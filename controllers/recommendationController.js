import axios from 'axios';

export const getRecommendations = async (req, res) => {
    try {
        const { item_name } = req.body;

        if (!item_name) {
            return res.status(400).json({ message: 'item_name is required' });
        }

        // Call the Python Recommendation Agent
        // Assuming it's running on port 8000
        const response = await axios.post('http://127.0.0.1:8000/recommendations', {
            item_name: item_name,
            limit: 5
        });

        // The Python agent returns { primary_item: {...}, recommendations: [...] }
        // We just want to return the whole response or just recommendations.
        // Let's return the whole thing so frontend can decide.
        res.json(response.data);

    } catch (error) {
        console.error('Error fetching recommendations from agent:', error.message);
        // Fallback or error
        res.status(500).json({ message: 'Error fetching recommendations', error: error.message });
    }
};
