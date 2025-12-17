import axios from 'axios';

async function verifyId() {
    try {
        console.log('Verifying ID for Samsung Galaxy A57...');
        const response = await axios.post('http://127.0.0.1:8000/recommendations', {
            item_name: 'Samsung Galaxy A57',
            limit: 5
        });
        const primary = response.data.primary_item;
        console.log('Primary Item ID:', primary.id);
        if (primary.id === 1) {
            console.log('SUCCESS: ID matches DB ID (1)');
        } else {
            console.log('FAILURE: ID mismatch. Expected 1, got', primary.id);
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
}

verifyId();
