const API = 'http://localhost:3000';

async function post(url, data) {
    const res = await fetch(API + url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    return await res.json();
}

async function get(url) {
    const res = await fetch(API + url);
    return await res.json();
}