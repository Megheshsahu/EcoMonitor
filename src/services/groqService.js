import Groq from "groq-sdk";

// Check if Groq API key is available
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const isGroqConfigured = GROQ_API_KEY && GROQ_API_KEY.trim() !== '';

// Initialize Groq client only if API key is available
let groq = null;
if (isGroqConfigured) {
  groq = new Groq({
    apiKey: GROQ_API_KEY,
    dangerouslyAllowBrowser: true // Required for browser usage
  });
  console.log('✅ Groq AI initialized successfully');
} else {
  console.warn('⚠️ Groq API key not configured - AI features will use fallback responses');
}

/**
 * Generate AI-powered sustainability suggestions
 * @param {Object} userData - User's eco data
 * @param {number} userData.ecoScore - User's current eco score
 * @param {number} userData.waterSaved - Total water saved
 * @param {number} userData.carbonReduced - Total carbon reduced
 * @param {Array} userData.recentActivities - Recent user activities
 * @returns {Promise<string>} AI-generated suggestions
 */
export async function generateAISuggestions(userData) {
  // Fallback response if Groq is not configured
  if (!isGroqConfigured || !groq) {
    return getFallbackSuggestions(userData);
  }

  try {
    const prompt = `You are EcoTwin, an AI sustainability coach. Based on the user's data:
- Eco Score: ${userData.ecoScore}/100
- Water Saved: ${userData.waterSaved}L
- Carbon Reduced: ${userData.carbonReduced}kg CO2
- Recent Activities: ${userData.recentActivities.join(", ")}

Provide 3-5 personalized, actionable sustainability tips to help them improve. Be encouraging and specific. Keep it concise and practical.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are EcoTwin, a friendly and knowledgeable AI sustainability coach. You provide personalized, actionable advice to help people reduce their environmental impact. Be encouraging, specific, and practical."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 1,
      max_tokens: 1024,
      top_p: 1,
      stream: false
    });

    return chatCompletion.choices[0]?.message?.content || "Keep up the great work on your sustainability journey!";
  } catch (error) {
    console.error("Error generating AI suggestions:", error);
    return getFallbackSuggestions(userData);
  }
}

/**
 * Generate motivational message based on user's progress
 * @param {Object} userData - User's eco data
 * @returns {Promise<string>} AI-generated motivation
 */
export async function generateMotivation(userData) {
  // Fallback response if Groq is not configured
  if (!isGroqConfigured || !groq) {
    return getFallbackMotivation(userData);
  }

  try {
    const prompt = `User's sustainability stats:
- Eco Score: ${userData.ecoScore}/100
- Water Saved: ${userData.waterSaved}L
- Carbon Reduced: ${userData.carbonReduced}kg CO2
- Days Active: ${userData.daysActive}

Generate a short, encouraging motivational message (2-3 sentences) celebrating their progress and inspiring continued action.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are EcoTwin, an encouraging sustainability coach. Create brief, uplifting messages that celebrate user achievements and inspire continued environmental action."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 1.2,
      max_tokens: 256,
      top_p: 1,
      stream: false
    });

    return chatCompletion.choices[0]?.message?.content || "You're making a real difference! 🌱";
  } catch (error) {
    console.error("Error generating motivation:", error);
    return getFallbackMotivation(userData);
  }
}

/**
 * Get AI analysis of user's weekly performance
 * @param {Object} weeklyData - Weekly statistics
 * @returns {Promise<string>} AI-generated analysis
 */
export async function analyzeWeeklyPerformance(weeklyData) {
  // Fallback response if Groq is not configured
  if (!isGroqConfigured || !groq) {
    return getFallbackAnalysis(weeklyData);
  }

  try {
    const prompt = `Analyze this week's sustainability performance:
- Total Water Saved: ${weeklyData.totalWater}L
- Total Carbon Reduced: ${weeklyData.totalCarbon}kg CO2
- Active Days: ${weeklyData.activeDays}/7
- Trend: ${weeklyData.trend}

Provide a brief analysis (3-4 sentences) highlighting strengths, areas for improvement, and one specific action they can take next week.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are EcoTwin, an insightful sustainability analyst. Provide constructive, data-driven feedback on environmental performance with specific recommendations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.9,
      max_tokens: 512,
      top_p: 1,
      stream: false
    });

    return chatCompletion.choices[0]?.message?.content || "You're on the right track! Keep tracking your impact.";
  } catch (error) {
    console.error("Error analyzing performance:", error);
    return getFallbackAnalysis(weeklyData);
  }
}

/**
 * Generate streaming response for chat-based interactions
 * @param {string} userMessage - User's question or message
 * @param {Object} context - Additional context about user
 * @returns {AsyncIterator} Stream of response chunks
 */
export async function* streamAIResponse(userMessage, context = {}) {
  // Fallback response if Groq is not configured
  if (!isGroqConfigured || !groq) {
    yield "Hello! I'm EcoTwin, your AI sustainability coach. To enable full AI features, please configure your Groq API key in the .env file. In the meantime, I can help you navigate the app and provide basic eco-tips!";
    return;
  }

  try {
    const systemPrompt = `You are EcoTwin, the AI companion for EcoTrack. Help users with sustainability questions and provide guidance on water conservation, carbon reduction, and eco-friendly living. 

User Context:
- Eco Score: ${context.ecoScore || "Unknown"}
- Water Saved: ${context.waterSaved || 0}L
- Carbon Reduced: ${context.carbonReduced || 0}kg CO2`;

    const stream = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 1,
      max_tokens: 1024,
      top_p: 1,
      stream: true
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        yield content;
      }
    }
  } catch (error) {
    console.error("Error streaming AI response:", error);
    yield "I'm having trouble connecting right now. Please try again in a moment.";
  }
}

// Fallback functions when Groq is not configured
function getFallbackSuggestions(userData) {
  const suggestions = [
    "💧 Try shorter showers (5-7 minutes) to save water and energy.",
    "🚴 Consider biking or walking for short trips instead of driving.",
    "🌱 Start composting food scraps to reduce waste and enrich soil.",
    "💡 Switch to LED bulbs - they use 75% less energy than traditional bulbs.",
    "♻️ Bring reusable bags when shopping to reduce plastic waste."
  ];
  
  const personalizedTips = [];
  
  if (userData.ecoScore < 50) {
    personalizedTips.push("🎯 Focus on small daily changes - they add up to big impact!");
  }
  
  if (userData.waterSaved < 100) {
    personalizedTips.push("💧 Track your water usage - awareness is the first step to conservation.");
  }
  
  if (userData.carbonReduced < 50) {
    personalizedTips.push("🌍 Try meatless Mondays to reduce your carbon footprint.");
  }
  
  return [...personalizedTips, ...suggestions.slice(0, 3)].join("\n\n");
}

function getFallbackMotivation(userData) {
  const messages = [
    "🌟 You're making a real difference! Every eco-friendly choice counts.",
    "💪 Keep up the amazing work! Your efforts are helping create a sustainable future.",
    "🎉 Great progress! You're part of the solution to environmental challenges.",
    "✨ Your commitment to sustainability is inspiring. Keep it up!"
  ];
  
  const randomMessage = messages[Math.floor(Math.random() * messages.length)];
  
  if (userData.ecoScore >= 70) {
    return `${randomMessage} With an eco score of ${userData.ecoScore}, you're leading by example! 🌱`;
  }
  
  return randomMessage;
}

function getFallbackAnalysis(weeklyData) {
  let analysis = `This week, you saved ${weeklyData.totalWater}L of water and reduced ${weeklyData.totalCarbon}kg of CO2 emissions. `;
  
  if (weeklyData.activeDays >= 5) {
    analysis += "Excellent consistency! You've been active ${weeklyData.activeDays} out of 7 days. ";
  } else {
    analysis += "Try to track your activities more consistently for better insights. ";
  }
  
  if (weeklyData.trend === "up") {
    analysis += "Your impact is growing - keep the momentum going! 🚀";
  } else if (weeklyData.trend === "down") {
    analysis += "Let's work on improving next week. Small steps lead to big changes!";
  } else {
    analysis += "You're maintaining steady progress. Consider challenging yourself with new eco-goals!";
  }
  
  return analysis;
}

export default {
  generateAISuggestions,
  generateMotivation,
  analyzeWeeklyPerformance,
  streamAIResponse
};
