const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

// O Render vai ler as chaves que você configurou no painel (Environment)
const VIZZION_PUBLIC_KEY = process.env.VIZZION_PUBLIC_KEY;
const VIZZION_SECRET_KEY = process.env.VIZZION_SECRET_KEY;

app.post('/api/gerar-pix', async (req, res) => {
    try {
        const { valor } = req.body; 
        const amountReais = (valor || 3000) / 100; // Ex: 3000 centavos = R$ 30,00

        const payload = {
            identifier: 'projeto-' + Date.now(),
            amount: amountReais,
            client: {
                name: 'projeto1',
                email: 'projeto@projeto.com',
                phone: '(11) 99999-9999',
                document: '111.444.777-35'
            },
            products: [
                { id: 'projeto-um', name: 'projeto - um', quantity: 1, price: amountReais }
            ]
        };

        // Endereço CORRETO da API da Vizzion (api. e não app.)
        const response = await axios.post('https://api.vizzionpay.com.br/api/v1/gateway/pix/receive', payload, {
            headers: {
                'Content-Type': 'application/json',
                'x-public-key': VIZZION_PUBLIC_KEY,
                'x-secret-key': VIZZION_SECRET_KEY
            }
        });

        const pixCode = response.data.pix && response.data.pix.code;

        res.json({
            success: true,
            pixCopyPaste: pixCode || null,
            transactionId: response.data.transactionId || null,
            raw: response.data
        });

    } catch (error) {
        console.error('Erro Vizzion:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            message: 'Erro ao gerar PIX',
            details: error.response?.data || error.message
        });
    }
});

app.get('/', (req, res) => {
    res.send('Backend Ponte Vizzion está rodando.');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
