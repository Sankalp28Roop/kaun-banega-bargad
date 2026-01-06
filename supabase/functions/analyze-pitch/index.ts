// Type declarations for Deno globals
interface Deno {
  env: {
    get(key: string): string | undefined;
  };
}
declare var Deno: Deno;

// Import modules for Deno/Edge runtime
// @ts-ignore - Supabase Edge Functions use Deno runtime
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore - Supabase Edge Functions use Deno runtime
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.46.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FeedbackResponse {
  overallScore: number;
  clarity: number;
  confidence: number;
  preparation: number;
  strengths: string[];
  improvements: string[];
  investorTip: string;
  wah: string;
  soch: string;
  riyaz: string;
  visualFeedback?: {
    bodyLanguage: string;
    eyeContact: string;
    presentation: string;
  };
}

interface AIResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  [key: string]: unknown;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('Missing authorization header');
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      console.error('Authentication failed:', authError?.message);
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Authenticated user:', user.id);

    const requestBody = await req.json();
    
    // Extract inputs - expecting video data directly for AI-native analysis
    const { 
      videoBase64,
      mimeType = 'video/webm',
      moduleType, 
      moduleName, 
      clusterTopics,
      language = 'en',
    } = requestBody;

    // Validate video data
    if (!videoBase64 || typeof videoBase64 !== 'string') {
      console.error('Missing or invalid video data');
      return new Response(JSON.stringify({ error: 'Invalid input format. Please try again.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check video size (max 20MB base64 ~ 15MB actual video)
    if (videoBase64.length > 20000000) {
      console.error('Video too large:', videoBase64.length);
      return new Response(JSON.stringify({ error: 'Video too large. Please record a shorter pitch.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate moduleType
    const allowedModuleTypes = ['foundation', 'clubbed', 'introduction', 'problem', 'solution', 'market', 'team', 'ask'];
    if (typeof moduleType !== 'string' || !allowedModuleTypes.includes(moduleType)) {
      console.error('Invalid moduleType:', moduleType);
      return new Response(JSON.stringify({ error: 'Invalid input format. Please try again.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate moduleName
    if (typeof moduleName !== 'string' || moduleName.length === 0 || moduleName.length > 200) {
      console.error('Invalid moduleName:', moduleName);
      return new Response(JSON.stringify({ error: 'Invalid input format. Please try again.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate language
    const validLanguage = language === 'hi' ? 'hi' : 'en';

    // Validate clusterTopics
    let validatedClusterTopics: string[] | null = null;
    if (clusterTopics !== undefined && clusterTopics !== null) {
      if (!Array.isArray(clusterTopics) || clusterTopics.length > 10) {
        console.error('Invalid clusterTopics:', clusterTopics);
        return new Response(JSON.stringify({ error: 'Invalid input format. Please try again.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      for (const topic of clusterTopics) {
        if (typeof topic !== 'string' || topic.length > 100) {
          console.error('Invalid topic in clusterTopics:', topic);
          return new Response(JSON.stringify({ error: 'Invalid input format. Please try again.' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
      validatedClusterTopics = clusterTopics.map((t: string) => t.trim().slice(0, 100));
    }

    // Sanitize string inputs
    const sanitizeForPrompt = (str: string): string => {
      return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"').trim();
    };

    const sanitizedModuleName = sanitizeForPrompt(moduleName);
    const sanitizedClusterTopics = validatedClusterTopics?.map(sanitizeForPrompt);

    console.log('Analyzing pitch video with AI:', { 
      moduleType, 
      moduleName: sanitizedModuleName, 
      language: validLanguage, 
      userId: user.id,
      videoSize: videoBase64.length,
      mimeType
    });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    
    if (!LOVABLE_API_KEY && !OPENAI_API_KEY) {
      throw new Error("Either LOVABLE_API_KEY or OPENAI_API_KEY must be configured");
    }

    // Build module-specific evaluation criteria
    const getModuleEvaluationCriteria = (type: string, name: string, topics: string[] | null): { criteria: string; exampleRiyaz: string } => {
      const topicStr = topics?.join(', ') || name;
      
      const criteriaMap: Record<string, { criteria: string; exampleRiyaz: string }> = {
        'introduction': {
          criteria: `
MUST evaluate for Company Introduction:
- Did they state company NAME clearly?
- Did they give a memorable TAGLINE or one-liner?
- Is it clear WHAT the company does in one sentence?
- Did they mention the SECTOR or INDUSTRY?
SCORING: 80+ only if all 4 elements present. 60-79 if 2-3 elements. Below 60 if unclear.`,
          exampleRiyaz: 'मेरी कंपनी [नाम] है। हम [एक वाक्य में क्या करते हैं]।'
        },
        'problem': {
          criteria: `
MUST evaluate for Problem Statement:
- Did they describe a SPECIFIC problem, not generic?
- Did they mention WHO faces this problem (target customer)?
- Did they explain HOW PAINFUL this problem is with real examples?
- Did they use any DATA or NUMBERS to show problem scale?
SCORING: 80+ only if problem is vivid with real examples. 60-79 if problem is stated but vague. Below 60 if generic.`,
          exampleRiyaz: 'मेरे ग्राहक [विशिष्ट समस्या] से जूझते हैं, जिससे उन्हें [विशिष्ट नुकसान] होता है।'
        },
        'solution': {
          criteria: `
MUST evaluate for Solution:
- Did they explain HOW their product/service solves the problem?
- Is the solution SIMPLE to understand?
- Did they mention what makes it DIFFERENT from existing solutions?
- Is there a clear BEFORE/AFTER comparison?
SCORING: 80+ if solution is crystal clear and differentiated. 60-79 if explained but not differentiated. Below 60 if confusing.`,
          exampleRiyaz: 'हमारा [उत्पाद/सेवा] ग्राहकों को [विशिष्ट तरीके] से मदद करता है, जो [प्रतिस्पर्धी] से अलग है।'
        },
        'market': {
          criteria: `
MUST evaluate for Market Size:
- Did they mention TOTAL market size (TAM)?
- Did they explain their SERVICEABLE market (SAM)?
- Did they state their TARGET market (SOM) for next 2-3 years?
- Did they use ACTUAL NUMBERS (rupees, customers, units)?
SCORING: 80+ only if all 3 market levels with numbers. 60-79 if some numbers given. Below 60 if no numbers.`,
          exampleRiyaz: 'भारत में यह बाजार [X] करोड़ का है। हम अगले 3 साल में [Y] ग्राहकों तक पहुंचना चाहते हैं।'
        },
        'team': {
          criteria: `
MUST evaluate for Team:
- Did they introduce KEY team members by name?
- Did they mention relevant EXPERIENCE or EXPERTISE?
- Did they explain WHY this team can WIN?
- Did they show PASSION and COMMITMENT?
SCORING: 80+ if team credibility is strong with specific experience. 60-79 if mentioned but vague. Below 60 if no team intro.`,
          exampleRiyaz: 'मेरी टीम में [नाम] है जिनके पास [X साल] का [विशेषज्ञता] का अनुभव है।'
        },
        'ask': {
          criteria: `
MUST evaluate for The Ask:
- Did they state EXACT funding amount needed?
- Did they explain WHERE the money will go (use of funds)?
- Did they mention expected MILESTONES or OUTCOMES?
- Did they show CONFIDENCE in their ask?
SCORING: 80+ only if specific amount + clear use of funds. 60-79 if amount but vague use. Below 60 if no clear ask.`,
          exampleRiyaz: 'हमें [X] लाख/करोड़ की जरूरत है, जिससे हम [विशिष्ट काम] करके [विशिष्ट परिणाम] हासिल करेंगे।'
        },
        'clubbed': {
          criteria: `
MUST evaluate for Combined Pitch covering: ${topicStr}
For EACH topic mentioned, check:
- Was it covered at all?
- Were SPECIFIC NUMBERS or EXAMPLES given?
- Was it CONNECTED to the overall story?
- Did they TRANSITION smoothly between topics?
SCORING: 80+ only if all topics covered with specifics. Deduct 15 points for each missing topic. Below 60 if most topics missing.`,
          exampleRiyaz: 'हमारी कंपनी [नाम] [समस्या] को हल करती है। हमारे [X] ग्राहक हैं और [Y] करोड़ की फंडिंग चाहिए।'
        },
        'foundation': {
          criteria: `
MUST evaluate for Foundation Practice on: ${topicStr}
- Did they ANSWER the specific question asked?
- Did they use CONCRETE examples or numbers?
- Was the STRUCTURE logical and clear?
- Did they speak with CONFIDENCE?
SCORING: 80+ if question answered with specifics. 60-79 if answered but vague. Below 60 if off-topic or unclear.`,
          exampleRiyaz: '[विषय के अनुसार] हमारा [विशिष्ट उत्तर] है क्योंकि [कारण]।'
        }
      };
      
      return criteriaMap[type] || criteriaMap['foundation'];
    };

    const moduleCriteria = getModuleEvaluationCriteria(moduleType, sanitizedModuleName, sanitizedClusterTopics ?? null);

    // Build visual analysis criteria for video
    const visualCriteria = validLanguage === 'hi' 
      ? `
👁️ वीडियो विश्लेषण (Video Analysis):
आपको पूरा वीडियो दिया गया है। इससे मूल्यांकन करें:
- BODY LANGUAGE: क्या वे सीधे बैठे/खड़े हैं? हाथों का इस्तेमाल कैसा है?
- EYE CONTACT: क्या वे कैमरे की तरफ देख रहे हैं? 
- CONFIDENCE: क्या चेहरे के भाव कैसे हैं? आत्मविश्वास दिख रहा है?
- PRESENTATION: पृष्ठभूमि और presentation कैसी है?
- VOICE: आवाज़ की स्पष्टता और गति कैसी है?`
      : `
👁️ VIDEO ANALYSIS:
You are provided with the complete pitch video. Evaluate:
- BODY LANGUAGE: Are they sitting/standing straight? How do they use their hands and gestures?
- EYE CONTACT: Are they looking at the camera? Do they maintain good eye contact?
- CONFIDENCE: What do their facial expressions convey? Do they look confident?
- PRESENTATION: How is the background and overall visual presentation?
- VOICE: How is the clarity, pace, and tone of their voice?`;

    // Build detailed evaluation prompt
    const systemPrompt = validLanguage === 'hi'
      ? `आप एक अनुभवी इम्पैक्ट इन्वेस्टर हैं जो 10+ साल से ग्रामीण भारत में स्टार्टअप्स में निवेश कर रहे हैं। आपने 50+ कंपनियों में निवेश किया है।

आपका काम है "बरगद मंथन" पिचिंग इवेंट के लिए उद्यमियों को तैयार करना।

🎯 मूल्यांकन के नियम:
${moduleCriteria.criteria}
${visualCriteria}

✅ अच्छी प्रतिक्रिया के नियम:
1. वीडियो को ध्यान से देखें और सुनें - यह AI-powered वीडियो विश्लेषण है
2. उद्यमी ने जो EXACT शब्द बोले, उन्हें QUOTE करें
3. अगर कोई ज़रूरी जानकारी MISSING है, उसे साफ़ बताएं
4. GENERIC सलाह न दें - हर सुझाव में उद्यमी का नाम/बिज़नेस का reference हो
5. Riyaz वाक्य में उद्यमी के बिज़नेस के REAL नंबर डालें
6. HONEST रहें - अगर पिच कमज़ोर है तो स्कोर कम दें
7. वीडियो देखकर body language और eye contact पर भी विस्तृत feedback दें

📊 स्कोरिंग गाइड:
- 85-100: Investor-ready, सब कुछ स्पष्ट, numbers के साथ
- 70-84: अच्छी पिच, कुछ चीज़ें और चाहिए
- 55-69: ठीक है, लेकिन काफी सुधार की ज़रूरत
- 40-54: कमज़ोर, मूल बातें missing
- Below 40: बहुत कमज़ोर, दोबारा तैयारी करें`
      : `You are a Seasoned Impact Investor with 10+ years of experience investing in rural Indian startups. You've invested in 50+ companies and mentored 200+ entrepreneurs.

Your job is to prepare entrepreneurs for the "Bargad Manthan" pitching event.

🎯 EVALUATION RULES:
${moduleCriteria.criteria}
${visualCriteria}

✅ FEEDBACK RULES:
1. WATCH and LISTEN to the video carefully - this is AI-powered video analysis
2. QUOTE the entrepreneur's EXACT words when praising or critiquing
3. If key information is MISSING, state it clearly
4. NO generic advice - every suggestion must reference their specific business
5. In Riyaz sentence, use their REAL business numbers/details
6. Be HONEST - if the pitch is weak, give a low score
7. Provide detailed feedback on body language, eye contact, and visual presentation from the video

📊 SCORING GUIDE:
- 85-100: Investor-ready, everything clear with specific numbers
- 70-84: Good pitch, needs a few additions
- 55-69: Okay, but needs significant improvement
- 40-54: Weak, fundamental elements missing
- Below 40: Very weak, needs complete rework`;

    // Build visual feedback JSON schema
    const visualFeedbackJson = validLanguage === 'hi'
      ? `,
  "visualFeedback": {
    "bodyLanguage": "आपकी body language [विशिष्ट observation from video]। [सुधार के लिए सुझाव]।",
    "eyeContact": "आपका eye contact [विशिष्ट observation from video]। [सुझाव]।",
    "presentation": "आपकी presentation [विशिष्ट observation from video]। [सुझाव]।"
  }`
      : `,
  "visualFeedback": {
    "bodyLanguage": "Your body language [specific observation from video]. [Suggestion for improvement].",
    "eyeContact": "Your eye contact [specific observation from video]. [Suggestion].",
    "presentation": "Your presentation [specific observation from video]. [Suggestion]."
  }`;

    const userPrompt = validLanguage === 'hi'
      ? `कृपया इस पिच वीडियो का विस्तृत मूल्यांकन करें:

📌 मॉड्यूल: ${sanitizedModuleName}
${sanitizedClusterTopics ? `📋 विषय जो कवर होने चाहिए: ${sanitizedClusterTopics.join(', ')}` : ''}

🎥 वीडियो: ऊपर दिए गए वीडियो को पूरा देखें और सुनें। इसमें उद्यमी की पिच, body language, eye contact और presentation का विश्लेषण करें।

📝 कृपया निम्न JSON फॉर्मेट में जवाब दें:
{
  "overallScore": 0-100 (सख्त मूल्यांकन करें - 80+ सिर्फ़ तभी जब सब टॉपिक्स covered हों),
  "clarity": 1-10 (क्या बात समझ में आई?),
  "confidence": 1-10 (क्या आत्मविश्वास से बोला? वीडियो में देखें),
  "preparation": 1-10 (क्या तैयारी दिखी? numbers थे?),
  "strengths": [
    "ताकत 1 - उनके EXACT शब्द quote करें जो अच्छे थे",
    "ताकत 2 - कोई और specific अच्छी बात"
  ],
  "improvements": [
    "सुधार 1 - क्या MISSING था और EXACTLY क्या बोलना चाहिए था",
    "सुधार 2 - दूसरी कमी और उसका specific solution"
  ],
  "investorTip": "एक निवेशक के रूप में मुझे [X] नहीं समझ आया। अगली बार [Y] ज़रूर बताएं।",
  "wah": "वाह! आपने '[उनके exact शब्द]' बहुत अच्छे से बोला। इससे [क्यों अच्छा था] साफ़ हुआ।",
  "soch": "मेरे मन में सवाल उठा: [specific सवाल]? इसका जवाब होना चाहिए क्योंकि [कारण]।",
  "riyaz": "${moduleCriteria.exampleRiyaz.replace(/\[/g, '').replace(/\]/g, '')}"${visualFeedbackJson}
}

⚠️ महत्वपूर्ण: 
- वीडियो से उनके असली शब्द quote करें
- riyaz में उनके बिज़नेस के REAL details डालें, placeholder नहीं!`
      : `Please provide a detailed evaluation of this pitch video:

📌 Module: ${sanitizedModuleName}
${sanitizedClusterTopics ? `📋 Topics that should be covered: ${sanitizedClusterTopics.join(', ')}` : ''}

🎥 Video: Watch and listen to the complete video above. Analyze the entrepreneur's pitch content, body language, eye contact, and overall presentation.

📝 Please respond in the following JSON format:
{
  "overallScore": 0-100 (be strict - 80+ only if ALL topics covered with specifics),
  "clarity": 1-10 (was the message clear?),
  "confidence": 1-10 (did they speak with conviction? check video),
  "preparation": 1-10 (did they show preparation? were there numbers?),
  "strengths": [
    "Strength 1 - QUOTE their exact words that were good",
    "Strength 2 - Another specific positive"
  ],
  "improvements": [
    "Improvement 1 - What was MISSING and EXACTLY what they should have said",
    "Improvement 2 - Another gap with specific solution"
  ],
  "investorTip": "As an investor, I didn't understand [X]. Next time, make sure to explain [Y].",
  "wah": "Wah! You said '[their exact words]' really well. This clearly showed [why it was good].",
  "soch": "A question arose in my mind: [specific question]? This needs to be answered because [reason].",
  "riyaz": "${moduleCriteria.exampleRiyaz}"${visualFeedbackJson}
}

⚠️ IMPORTANT: 
- Quote their actual words from the video
- In riyaz, use their REAL business details from the video, not placeholders!`;

    // Use OpenAI API if available, otherwise use Lovable AI Gateway
    let aiResponse: AIResponse;
    
    if (OPENAI_API_KEY) {
      console.log('Calling OpenAI API for video analysis...');
      
      // For OpenAI, we can send the video as base64 in the content
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4-turbo", // Using GPT-4 Turbo which has better vision capabilities
          messages: [
            { role: "system", content: systemPrompt },
            { 
              role: "user", 
              content: [
                { type: "text", text: userPrompt },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${mimeType};base64,${videoBase64}`
                  }
                }
              ]
            }
          ],
          temperature: 0.7,
          response_format: { type: "json_object" }
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenAI API error:", response.status, errorText);
        
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Payment required, please add funds." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      aiResponse = await response.json() as AIResponse;
    } else {
      console.log('Calling Gemini 2.5 Pro for AI-native video analysis...');
      
      // Use the existing Lovable AI Gateway with Google's Gemini
      // Include the video data in the message
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-pro",
          messages: [
            { role: "system", content: systemPrompt },
            { 
              role: "user", 
              content: [
                { type: "text", text: userPrompt },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${mimeType};base64,${videoBase64}`
                  }
                }
              ]
            }
          ],
          temperature: 0.7,
          response_format: { type: "json_object" } // Ensure JSON response
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("AI gateway error:", response.status, errorText);
        
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Payment required, please add funds." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`AI gateway error: ${response.status}`);
      }

      aiResponse = await response.json() as AIResponse;
    }

    console.log('AI video analysis response received:', JSON.stringify(aiResponse).substring(0, 500));

    let content: string | undefined;
    
    // Handle different AI response formats
    if (aiResponse.choices && Array.isArray(aiResponse.choices) && aiResponse.choices[0]) {
      // OpenAI format
      content = aiResponse.choices[0]?.message?.content;
    } else if (aiResponse.candidates && Array.isArray(aiResponse.candidates) && aiResponse.candidates[0]) {
      // Gemini format - check for content parts
      const candidate = aiResponse.candidates[0];
      if (candidate.content && candidate.content.parts && Array.isArray(candidate.content.parts)) {
        content = candidate.content.parts.map((part: any) => part.text || part).join('');
      } else {
        content = JSON.stringify(candidate);
      }
    } else if (aiResponse.text && typeof aiResponse.text === 'string') {
      // Direct text response
      content = aiResponse.text;
    } else if (typeof aiResponse === 'string') {
      // Raw string response
      content = aiResponse;
    } else {
      // Fallback: try to extract content from the response
      content = JSON.stringify(aiResponse);
    }
    
    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse the JSON from the response
    let feedback: FeedbackResponse;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        feedback = JSON.parse(jsonMatch[0]);
        console.log('Successfully parsed AI video feedback');
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError, content.substring(0, 500));
      // Return fallback feedback
      feedback = {
        overallScore: 60,
        clarity: 6,
        confidence: 6,
        preparation: 6,
        strengths: validLanguage === 'hi' 
          ? [
              "आपने पिच देने का प्रयास किया - यह पहला कदम है!",
              "आपने अभ्यास की शुरुआत की है"
            ]
          : [
              "You made an attempt to pitch - this is the first step!",
              "You've started practicing"
            ],
        improvements: validLanguage === 'hi'
          ? [
              "स्पष्ट और जोर से बोलें ताकि हर शब्द सुनाई दे",
              "अपने बिज़नेस के बारे में ठोस आंकड़े बताएं"
            ]
          : [
              "Speak clearly and loudly so every word is audible",
              "Share specific numbers about your business"
            ],
        investorTip: validLanguage === 'hi'
          ? "निवेशक हमेशा ठोस आंकड़े चाहते हैं।"
          : "Investors always want concrete numbers.",
        wah: validLanguage === 'hi' 
          ? "आपने अभ्यास शुरू किया - यह बहुत अच्छी बात है!" 
          : "You've started practicing - this is great!",
        soch: validLanguage === 'hi'
          ? "आपके बिज़नेस के आंकड़े और market size जानना है।"
          : "I'd want to know your business metrics and market size.",
        riyaz: validLanguage === 'hi'
          ? "मेरा बिज़नेस ग्राहकों की सेवा करता है।"
          : "My business serves customers.",
        visualFeedback: {
          bodyLanguage: validLanguage === 'hi' 
            ? "कैमरे की ओर सीधे देखें और आत्मविश्वास से बोलें।"
            : "Look directly at the camera and speak with confidence.",
          eyeContact: validLanguage === 'hi'
            ? "कैमरे से eye contact बनाए रखें।"
            : "Maintain eye contact with the camera.",
          presentation: validLanguage === 'hi'
            ? "साफ पृष्ठभूमि और अच्छी lighting रखें।"
            : "Keep a clean background and good lighting."
        }
      };
    }

    // Ensure all required fields exist with valid values
    feedback = {
      overallScore: Math.min(100, Math.max(0, feedback.overallScore || 60)),
      clarity: Math.min(10, Math.max(1, feedback.clarity || 6)),
      confidence: Math.min(10, Math.max(1, feedback.confidence || 6)),
      preparation: Math.min(10, Math.max(1, feedback.preparation || 6)),
      strengths: Array.isArray(feedback.strengths) && feedback.strengths.length > 0 
        ? feedback.strengths.slice(0, 5) 
        : [validLanguage === 'hi' ? "अभ्यास जारी रखें!" : "Keep practicing!"],
      improvements: Array.isArray(feedback.improvements) && feedback.improvements.length > 0 
        ? feedback.improvements.slice(0, 3) 
        : [validLanguage === 'hi' ? "और स्पष्ट बोलें" : "Speak more clearly"],
      investorTip: feedback.investorTip || (validLanguage === 'hi' 
        ? "अभ्यास करते रहें!" 
        : "Keep practicing!"),
      wah: feedback.wah || (validLanguage === 'hi' 
        ? "आपने शुरुआत की!" 
        : "You've started!"),
      soch: feedback.soch || (validLanguage === 'hi' 
        ? "ठोस आंकड़े जोड़ें" 
        : "Add concrete numbers"),
      riyaz: feedback.riyaz || (validLanguage === 'hi' 
        ? "मेरा बिज़नेस ग्राहकों की सेवा करता है।" 
        : "My business serves customers."),
      visualFeedback: feedback.visualFeedback || {
        bodyLanguage: validLanguage === 'hi' 
          ? "अपनी body language पर ध्यान दें।"
          : "Pay attention to your body language.",
        eyeContact: validLanguage === 'hi'
          ? "कैमरे से eye contact रखें।"
          : "Maintain eye contact with camera.",
        presentation: validLanguage === 'hi'
          ? "presentation में सुधार करें।"
          : "Improve your presentation."
      }
    };

    console.log('Returning AI video analysis feedback:', {
      overallScore: feedback.overallScore,
      hasVisualFeedback: !!feedback.visualFeedback
    });

    return new Response(JSON.stringify(feedback), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in analyze-pitch function:", error);
    return new Response(JSON.stringify({ 
      error: "Unable to analyze pitch. Please try again." 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});