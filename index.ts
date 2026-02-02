import http from 'node:http'
import dotenv from 'dotenv';
import https from 'node:https';
dotenv.config();
const server = http.createServer((req: http.IncomingMessage, res: http.ServerResponse) => {
    if(req.method !== "POST"){
        res.writeHead(404)
        res.end("Method Not Allowed");
        return;
    }
    const options = {
        hostname: 'localhost',
        port: 4000,
        method: 'POST',
        path: '/v1/chat/completions',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        }
    }

    const proxyReq = http.request(options, (proxyRes) => {
        const headers = {...proxyRes.headers};
        delete headers['content-length'];
        res.writeHead(proxyRes.statusCode || 200, headers);
        let buffer = '';
        proxyRes.on('data', (chunk) => {
            buffer += chunk.toString(); 
            while(buffer.includes('\n\n')){
                const index = buffer.indexOf('\n\n');
                const completeChunk = buffer.substring(0, index);
                buffer = buffer.substring(index + 2);
                res.write(completeChunk + '\n\n');
            }
        })
        proxyRes.on('end', () => {
            console.log('end')
            res.end();
        })
    })

    req.pipe(proxyReq, {
        end: true
    });

    proxyReq.on('error', (e) => {
        res.writeHead(500);
        res.end(`Problem with request: ${e.message}`);
    })
})  

server.listen(3000, () => {
    console.log('Server is listening on port 3000')
})