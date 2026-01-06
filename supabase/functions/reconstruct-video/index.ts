// @ts-ignore - Supabase Edge Functions use Deno runtime
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore - Supabase Edge Functions use Deno runtime
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.46.1";

interface Deno {
  env: {
    get(key: string): string | undefined;
  };
}
declare var Deno: Deno;

interface ReconstructRequest {
  manifestPath: string;
}

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { manifestPath }: ReconstructRequest = await req.json();
    
    if (!manifestPath || !manifestPath.endsWith('.manifest.json')) {
      return new Response(
        JSON.stringify({ error: 'Invalid manifest path' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Download the manifest file
    const { data: manifestData, error: manifestError } = await supabaseClient.storage
      .from('practice-videos')
      .download(manifestPath);

    if (manifestError) {
      return new Response(
        JSON.stringify({ error: 'Manifest not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const manifestText = await manifestData.text();
    const manifest = JSON.parse(manifestText);

    // Verify the user owns this video by checking the path structure (user_id/filename)
    const pathParts = manifestPath.split('/');
    if (pathParts[0] !== user.id) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized to access this video' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // For now, return the manifest data - in a real implementation, you'd combine the chunks
    // This is a simplified version that just validates and returns information about the video
    return new Response(
      JSON.stringify({ 
        success: true, 
        videoInfo: {
          fileName: manifest.fileName,
          totalChunks: manifest.totalChunks,
          timestamp: manifest.timestamp,
          userId: manifest.userId,
          moduleId: manifest.moduleId,
          attemptNumber: manifest.attemptNumber
        }
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Reconstruct video error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});