const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyzeMatch(resumeText, internship) {
  try {
    console.log('AI Analysis: Starting match prediction...');
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `You are an expert AI recruiter analyzing candidate-job fit.

RESUME:
${resumeText}

JOB POSTING:
Title: ${internship.title}
Company: ${internship.company}
Description: ${internship.description}
Required Skills: ${internship.requiredSkills.join(', ')}
Experience Required: ${internship.experienceRequired}
Location: ${internship.location}

TASK: Analyze this candidate's resume against the job requirements and provide a JSON response with:

1. matchScore (0-100): Overall compatibility percentage
2. matchedSkills: Array of skills the candidate has that match requirements
3. missingSkills: Array of required skills the candidate lacks
4. reasoning: 2-3 sentence explanation of the match score
5. recommendations: Specific advice for the candidate to improve their fit

IMPORTANT: 
- Be strict but fair in scoring
- Consider related skills (e.g., React.js experience is relevant for Frontend roles)
- Account for education and projects, not just work experience
- Focus on technical alignment

Respond ONLY with valid JSON, no markdown or extra text:`;

    console.log('AI Analysis: Calling Gemini API...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log('AI Analysis: Received response from Gemini');

    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```\n?/g, '');
    }

    const analysis = JSON.parse(jsonText);
    console.log('AI Analysis: Successfully parsed response');

    return {
      matchScore: analysis.matchScore || 0,
      aiAnalysis: {
        reasoning: analysis.reasoning || '',
        missingSkills: analysis.missingSkills || [],
        matchedSkills: analysis.matchedSkills || [],
        recommendations: analysis.recommendations || ''
      }
    };

  } catch (error) {
    console.error('AI Analysis Error:', error.message);
    
    const resumeLower = resumeText.toLowerCase();
    const requiredSkills = internship.requiredSkills.map(s => s.toLowerCase());
    const matchedSkills = requiredSkills.filter(skill => 
      resumeLower.includes(skill)
    );
    
    const matchScore = Math.round((matchedSkills.length / requiredSkills.length) * 100);
    const missingSkills = requiredSkills.filter(skill => !resumeLower.includes(skill));

    console.log('AI Analysis: Using fallback keyword matching');

    return {
      matchScore,
      aiAnalysis: {
        reasoning: `Basic keyword match: ${matchedSkills.length} out of ${requiredSkills.length} required skills found.`,
        missingSkills,
        matchedSkills,
        recommendations: 'Add projects demonstrating missing skills to improve your match.'
      }
    };
  }
}

async function generateCoverLetter(resumeText, internship) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `Write a professional, concise cover letter (150-200 words) for this application.

CANDIDATE'S RESUME:
${resumeText}

JOB POSTING:
Title: ${internship.title}
Company: ${internship.company}
Description: ${internship.description}

Requirements:
- Professional tone
- Highlight relevant skills and experiences from the resume
- Show genuine interest in the role
- Keep it concise and impactful
- Do NOT use placeholder text like [Your Name] - write in first person

Write the cover letter:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();

  } catch (error) {
    console.error('Cover Letter Generation Error:', error);
    return `Dear Hiring Manager,

I am writing to express my strong interest in the ${internship.title} position at ${internship.company}. Based on my background and skills, I believe I would be a great fit for this role.

I am excited about the opportunity to contribute to your team and grow my skills in this area.

Thank you for considering my application.

Best regards`;
  }
}

module.exports = { analyzeMatch, generateCoverLetter };