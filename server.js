import express from "express";
import cors from "cors";
import { MercadoPagoConfig, Preference } from "mercadopago";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const FRONTEND_URL = process.env.FRONTEND_URL || "https://SEU-SITE.vercel.app";

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_TOKEN
});

app.get("/", (req, res) => {
  res.send("Backend Consulta Cigana funcionando 🔮");
});

app.post("/criar-pagamento", async (req, res) => {
  try {
    const { nome, pergunta, cartas } = req.body;

    if (!process.env.MP_TOKEN) {
      return res.status(500).json({
        erro: "Token do Mercado Pago não configurado"
      });
    }

    if (!nome || !pergunta || !cartas) {
      return res.status(400).json({
        erro: "Dados da consulta incompletos"
      });
    }

    const preference = new Preference(client);

    const response = await preference.create({
      body: {
        items: [
          {
            title: "Consulta Cigana VIP",
            quantity: 1,
            unit_price: 19.9,
            currency_id: "BRL"
          }
        ],
        payer: {
          name: nome
        },
        metadata: {
          nome,
          pergunta,
          cartas: JSON.stringify(cartas)
        },
        back_urls: {
          success: `${FRONTEND_URL}/sucesso.html`,
          failure: `${FRONTEND_URL}/erro.html`,
          pending: `${FRONTEND_URL}/pendente.html`
        },
        auto_return: "approved"
      }
    });

    res.json({
      init_point: response.init_point
    });

  } catch (error) {
    console.error("Erro ao criar pagamento:", error);
    res.status(500).json({
      erro: "Erro ao criar pagamento"
    });
  }
});

app.post("/webhook", async (req, res) => {
  console.log("🔔 Webhook recebido:", req.body);

  // Depois vamos colocar aqui o aviso no celular.
  // Primeiro vamos fazer o pagamento funcionar.

  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});