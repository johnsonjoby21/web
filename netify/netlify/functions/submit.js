// netlify/functions/submit.js

exports.handler = async function (event, context) {
    // Only allow POST
    if (event.httpMethod !== "POST") {
        return {
            statusCode: 405,
            body: JSON.stringify({ message: "METHOD_NOT_ALLOWED" })
        };
    }

    try {
        const data = JSON.parse(event.body);

        // Basic validation
        if (!data.name || !data.email || !data.message) {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: "INCOMPLETE_DATA" })
            };
        }

        // --- DATABASE LOGIC WOULD GO HERE ---
        // Since Netlify is serverless, you would typically connect to an external DB 
        // like Neon (Postgres), Supabase, or MongoDB Atlas here.
        // For this demo, we simulate a successful save.

        console.log("Received Data:", data);

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: "TRANSMISSION_RECEIVED_AND_LOGGED",
                db_status: "SERVERLESS_NODE_OK",
                received_data: {
                    user: data.name,
                    type: data.feedback_type || 'unknown'
                }
            })
        };

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ message: "SYSTEM_ERROR: " + error.message })
        };
    }
};
