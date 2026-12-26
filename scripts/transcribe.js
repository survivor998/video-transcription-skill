const fs = require('fs');
const path = require('path');

const API_KEY = (process.env.DASHSCOPE_API_KEY || '').trim();
if (!API_KEY) {
    console.error('Missing DASHSCOPE_API_KEY environment variable.');
    process.exit(1);
}
const BASE_URL = 'https://coding.dashscope.aliyuncs.com/v1';

async function transcribe(imagePath, prompt) {
    const base64Image = fs.readFileSync(imagePath).toString('base64');
    const response = await fetch(`${BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: 'qwen3.5-plus',
            messages: [{ role: 'user', content: [
                { type: 'image_url', image_url: { url: `data:image/png;base64,${base64Image}` } },
                { type: 'text', text: prompt }
            ]}]
        })
    });
    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
}

async function main() {
    const inputDir = process.argv[2] || '/tmp/frames';
    const outputFile = process.argv[3] || '/tmp/transcription.md';
    const prompt = process.argv[4] || '请转录图片中的所有文字内容';
    
    const frames = fs.readdirSync(inputDir).filter(f => f.endsWith('.png')).sort();
    console.log(`Processing ${frames.length} frames...`);
    
    const results = [];
    for (const frame of frames) {
        const result = await transcribe(path.join(inputDir, frame), prompt);
        if (result) results.push({ frame, content: result });
        await new Promise(r => setTimeout(r, 50));
    }
    
    const output = results.map(r => `## ${r.frame}\n\n${r.content}`).join('\n\n---\n\n');
    fs.writeFileSync(outputFile, output);
    console.log(`Saved to ${outputFile}`);
}

main();
