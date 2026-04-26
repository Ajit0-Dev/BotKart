const axios = require('axios');

async function test() {
    try {
        const res = await axios.post('http://localhost:8000/api/v1/auth/register', {
            name: "Test User",
            email: "test_new" + Date.now() + "@test.com",
            password: "password123",
            brand_name: "Test Brand"
        });
        console.log("SUCCESS");
        console.log(res.data);
    } catch (e) {
        console.log("ERROR");
        console.log(e.response?.data || e.message);
    }
}

test();
