# 🔐 Sistema de Login com Reconhecimento Facial

Sistema de autenticação que combina reconhecimento facial com senha, desenvolvido com Node.js, Express, SQLite e face-api.js.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Funcionalidades](#funcionalidades)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Como Executar](#como-executar)
- [Como Usar](#como-usar)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Detalhes Técnicos](#detalhes-técnicos)

## 🎯 Visão Geral

Este sistema implementa um fluxo de autenticação em duas etapas:

1. **Reconhecimento Facial**: Identifica o usuário através da câmera
2. **Verificação de Senha**: Confirma a identidade com senha

Durante o cadastro, o sistema captura 4 poses faciais obrigatórias (Frente, Esquerda, Direita, Cima) para garantir maior precisão no reconhecimento.

## 🛠 Tecnologias Utilizadas

### Backend

- **Node.js**: Runtime JavaScript
- **Express**: Framework web minimalista
- **SQLite3**: Banco de dados relacional leve
- **bcrypt**: Hash de senhas para segurança
- **body-parser**: Middleware para parsing de JSON

### Frontend

- **HTML5/CSS3**: Estrutura e estilização
- **JavaScript (Vanilla)**: Lógica da aplicação
- **face-api.js**: Biblioteca de reconhecimento facial baseada em TensorFlow.js
- **MediaDevices API**: Acesso à webcam

### Modelos de IA

- **TinyFaceDetector**: Detecção rápida de rostos
- **FaceLandmark68Net**: Extração de 68 pontos faciais
- **FaceRecognitionNet**: Geração de descritores faciais (128 dimensões)

## ✨ Funcionalidades

- ✅ Cadastro de usuários com captura de 4 poses faciais
- ✅ Validação em tempo real da pose do usuário
- ✅ Reconhecimento facial automático no login
- ✅ Autenticação em duas etapas (face + senha)
- ✅ Interface moderna com tema escuro
- ✅ Feedback visual em tempo real
- ✅ Armazenamento seguro de senhas (bcrypt)

## 📦 Requisitos

- **Node.js**: versão 14.x ou superior
- **npm**: versão 6.x ou superior
- **Navegador moderno**: Chrome, Firefox, Edge ou Safari (com suporte a WebRTC)
- **Webcam**: Câmera funcional conectada ao computador

## 🚀 Instalação

1. **Clone ou navegue até o diretório do projeto**:

```bash
cd /Projetos/login-facial
```

2. **Instale as dependências**:

```bash
npm install
```

Isso instalará:

- express
- sqlite3
- bcrypt
- body-parser
- nodemon (dev dependency)

## ▶️ Como Executar

### Modo Produção

```bash
npm start
```

### Modo Desenvolvimento (com auto-reload)

```bash
npm run dev
```

O servidor será iniciado em: **http://localhost:3000**

## 📖 Como Usar

### 1️⃣ Cadastro de Novo Usuário

1. Acesse http://localhost:3000
2. Clique em **"Create an account"**
3. Preencha:
   - Nome completo
   - Senha
4. Clique em **"Start Face Capture"**
5. Siga as instruções para capturar as 4 poses:
   - **Front** (Olhando para frente)
   - **Left** (Olhando para esquerda)
   - **Right** (Olhando para direita)
   - **Up** (Olhando para cima)
6. Aguarde a captura automática de cada pose
7. Clique em **"Register"**

### 2️⃣ Login

1. Acesse http://localhost:3000
2. Permita o acesso à câmera quando solicitado
3. Posicione seu rosto na frente da câmera
4. O sistema identificará você automaticamente
5. Digite sua senha
6. Clique em **"Login"**

### 🔄 Caso não seja reconhecido

- Clique em **"Not you? Retry"** para tentar novamente

## 📁 Estrutura do Projeto

```
login-facial/
├── src/
│   ├── server.js          # Servidor Express e rotas API
│   └── database.js        # Configuração SQLite
├── public/
│   ├── index.html         # Página de login
│   ├── register.html      # Página de cadastro
│   ├── css/
│   │   └── style.css      # Estilos da aplicação
│   └── js/
│       └── face-logic.js  # Lógica de reconhecimento facial
├── package.json           # Dependências e scripts
├── database.sqlite        # Banco de dados (criado automaticamente)
└── README.md             # Este arquivo
```

## 🔬 Detalhes Técnicos

### Banco de Dados

**Tabela `users`**:
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | Chave primária (auto-incremento) |
| name | TEXT | Nome do usuário |
| password_hash | TEXT | Hash bcrypt da senha |
| descriptors | TEXT | Array JSON de descritores faciais |

### API Endpoints

#### POST `/api/register`

Registra um novo usuário.

**Body**:

```json
{
  "name": "João Silva",
  "password": "senha123",
  "descriptors": [[...], [...], [...], [...]]
}
```

#### GET `/api/users/descriptors`

Retorna todos os descritores faciais para matching no frontend.

**Response**:

```json
[
  {
    "label": "João Silva",
    "descriptors": [[...], [...], [...], [...]]
  }
]
```

#### POST `/api/login`

Verifica a senha do usuário identificado.

**Body**:

```json
{
  "name": "João Silva",
  "password": "senha123"
}
```

### Detecção de Poses

A detecção de poses utiliza heurísticas geométricas baseadas nos 68 pontos faciais:

- **Frente**: Nariz centralizado entre as laterais do rosto
- **Esquerda**: Nariz mais próximo da lateral esquerda
- **Direita**: Nariz mais próximo da lateral direita
- **Cima**: Nariz mais próximo dos olhos verticalmente

### Segurança

- ✅ Senhas armazenadas com hash bcrypt (salt rounds: 10)
- ⚠️ **Nota**: Em produção, considere implementar:
  - HTTPS
  - Rate limiting
  - CSRF protection
  - Reconhecimento facial no backend (não enviar todos os descritores ao cliente)

## 🎨 Interface

- **Design**: Tema escuro moderno com glassmorphism
- **Cores**: Paleta baseada em Indigo/Slate
- **Tipografia**: Inter (Google Fonts)
- **Feedback Visual**: Indicadores de pose em tempo real
- **Responsivo**: Adaptável a diferentes tamanhos de tela

## 🐛 Troubleshooting

### Câmera não funciona

- Verifique se o navegador tem permissão para acessar a câmera
- Teste em outro navegador
- Verifique se outra aplicação está usando a câmera

### Reconhecimento não funciona

- Certifique-se de estar em ambiente bem iluminado
- Posicione o rosto de frente para a câmera
- Remova óculos escuros ou máscaras
- Tente recadastrar com poses mais claras

### Erro ao instalar dependências

```bash
# Limpe o cache e reinstale
rm -rf node_modules package-lock.json
npm install
```

## 📝 Licença

Este projeto foi desenvolvido para fins educacionais.

---

**Desenvolvido com ❤️ usando face-api.js e Node.js**
