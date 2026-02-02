import http from 'node:http';

const server = http.createServer((req: http.IncomingMessage, res: http.ServerResponse) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'cache-control': 'no-cache',
        'connection': 'keep-alive'
    });
    const words = ["Привіт,", " це", " безкоштовний", " тест", " твого", " проксі!"];
    let index = 0;
    const interval = setInterval(() => {
        if(index < words.length){
            const chunk = JSON.stringify({
                choices: [{
                    delta: { content: words[index] }
                }]
            })
            res.write(`data: ${chunk}\n\n`);
            index++;
        }else{
            res.write("data: [DONE]\n\n");
            res.end();
            clearInterval(interval);
        }
    }, 100)
});

server.listen(4000, () => {
    console.log('Mock AI server is listening on port 4000');
});