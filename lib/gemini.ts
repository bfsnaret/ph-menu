export const callGemini = async (prompt: string, systemInstruction: string = "") => {
    // In a real app, this should be an environment variable
    const apiKey = "";

    if (!apiKey) {
        console.warn("Gemini API Key is missing.");
        return "I am unable to connect to the chef's brain right now (Missing API Key).";
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Gemini API Error');

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, the chef is busy cooking!";
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Chef is busy right now! Please try again later.";
    }
};
