import React, { useEffect, useState } from "react";

// ============================================================
// CONFIGURAÇÃO DA MOCKAPI
// ============================================================

// URL BASE fornecida pela MockAPI
const API_BASE_URL = "https://6a67aca9157beab892d3aa9c.mockapi.io";

// Endpoint de usuários
const USUARIOS_API = `${API_BASE_URL}/usuarios`;

// Endpoint de posts
const POSTS_API = `${API_BASE_URL}/posts`;

// ============================================================
// TIPOS
// ============================================================

type Tela = "login" | "cadastro" | "feed";

interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha: string;
}

interface Post {
  id: string;
  titulo: string;
  conteudo: string;
  autor: string;
  autorId: string;
  data: string;
  curtidas: number;
}

interface Mensagem {
  texto: string;
  tipo: "sucesso" | "erro" | "";
}

// ============================================================
// APP
// ============================================================

export default function App() {
  // ----------------------------------------------------------
  // USUÁRIO
  // ----------------------------------------------------------

  const [usuarioLogado, setUsuarioLogado] = useState<Usuario | null>(null);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  // ----------------------------------------------------------
  // NAVEGAÇÃO
  // ----------------------------------------------------------

  const [tela, setTela] = useState<Tela>("login");

  // ----------------------------------------------------------
  // POSTS
  // ----------------------------------------------------------

  const [posts, setPosts] = useState<Post[]>([]);

  const [tituloPost, setTituloPost] = useState("");

  const [conteudoPost, setConteudoPost] = useState("");

  // ----------------------------------------------------------
  // ESTADOS
  // ----------------------------------------------------------

  const [carregando, setCarregando] = useState(false);

  const [carregandoPosts, setCarregandoPosts] = useState(false);

  const [postEnviando, setPostEnviando] = useState(false);

  const [curtindo, setCurtindo] = useState<string | null>(null);

  const [mensagem, setMensagem] = useState<Mensagem>({
    texto: "",
    tipo: "",
  });

  // ==========================================================
  // MENSAGEM
  // ==========================================================

  const mostrarMensagem = (texto: string, tipo: "sucesso" | "erro") => {
    setMensagem({
      texto,
      tipo,
    });

    setTimeout(() => {
      setMensagem({
        texto: "",
        tipo: "",
      });
    }, 4000);
  };

  // ==========================================================
  // RECUPERAR LOGIN
  // ==========================================================

  useEffect(() => {
    const usuarioSalvo = localStorage.getItem("usuario_logado");

    if (!usuarioSalvo) return;

    try {
      const usuario = JSON.parse(usuarioSalvo);

      if (usuario?.id) {
        setUsuarioLogado(usuario);
        setTela("feed");
      }
    } catch (error) {
      console.error("Erro ao recuperar usuário:", error);

      localStorage.removeItem("usuario_logado");
    }
  }, []);

  // ==========================================================
  // CARREGAR POSTS QUANDO ENTRAR NO FEED
  // ==========================================================

  useEffect(() => {
    if (tela === "feed") {
      carregarPosts();
    }
  }, [tela]);

  // ==========================================================
  // CADASTRO
  // ==========================================================

  const cadastrar = async (e: React.FormEvent) => {
    e.preventDefault();

    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();

    // --------------------------------------------------------
    // VALIDAÇÕES
    // --------------------------------------------------------

    if (!nomeLimpo || !emailLimpo || !senha) {
      mostrarMensagem("Preencha todos os campos.", "erro");

      return;
    }

    if (senha.length < 6) {
      mostrarMensagem("A senha precisa ter pelo menos 6 caracteres.", "erro");

      return;
    }

    setCarregando(true);

    try {
      // ------------------------------------------------------
      // BUSCAR USUÁRIOS
      // ------------------------------------------------------

      const busca = await fetch(USUARIOS_API);

      if (!busca.ok) {
        throw new Error(`Erro ${busca.status} ao acessar usuários.`);
      }

      const usuarios = await busca.json();

      // ------------------------------------------------------
      // VERIFICAR E-MAIL
      // ------------------------------------------------------

      const existe = usuarios.some(
        (usuario: Usuario) => usuario.email?.toLowerCase().trim() === emailLimpo
      );

      if (existe) {
        mostrarMensagem("Este e-mail já está cadastrado.", "erro");

        return;
      }

      // ------------------------------------------------------
      // CRIAR USUÁRIO
      // ------------------------------------------------------

      const resposta = await fetch(USUARIOS_API, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Accept: "application/json",
        },

        body: JSON.stringify({
          nome: nomeLimpo,
          email: emailLimpo,
          senha: senha,
        }),
      });

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} ao cadastrar usuário.`);
      }

      // ------------------------------------------------------
      // LIMPAR
      // ------------------------------------------------------

      setNome("");
      setEmail("");
      setSenha("");

      setTela("login");

      mostrarMensagem(
        "Conta criada com sucesso! Agora faça seu login.",
        "sucesso"
      );
    } catch (error) {
      console.error("Erro no cadastro:", error);

      mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
    } finally {
      setCarregando(false);
    }
  };

  // ==========================================================
  // LOGIN
  // ==========================================================

  const fazerLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailLimpo = email.trim().toLowerCase();

    if (!emailLimpo || !senha) {
      mostrarMensagem("Digite seu e-mail e sua senha.", "erro");

      return;
    }

    setCarregando(true);

    try {
      // ------------------------------------------------------
      // BUSCAR USUÁRIOS
      // ------------------------------------------------------

      const resposta = await fetch(USUARIOS_API);

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      const usuarios = await resposta.json();

      // ------------------------------------------------------
      // PROCURAR USUÁRIO
      // ------------------------------------------------------

      const usuario = usuarios.find(
        (item: Usuario) =>
          item.email?.toLowerCase().trim() === emailLimpo &&
          item.senha === senha
      );

      if (!usuario) {
        mostrarMensagem("E-mail ou senha incorretos.", "erro");

        return;
      }

      // ------------------------------------------------------
      // SALVAR SESSÃO
      // ------------------------------------------------------

      localStorage.setItem("usuario_logado", JSON.stringify(usuario));

      setUsuarioLogado(usuario);

      setSenha("");

      setTela("feed");

      mostrarMensagem(`Bem-vindo(a), ${usuario.nome}!`, "sucesso");
    } catch (error) {
      console.error("Erro no login:", error);

      mostrarMensagem("Erro ao conectar ao servidor.", "erro");
    } finally {
      setCarregando(false);
    }
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const sair = () => {
    localStorage.removeItem("usuario_logado");

    setUsuarioLogado(null);

    setNome("");
    setEmail("");
    setSenha("");

    setPosts([]);

    setTela("login");

    mostrarMensagem("Você saiu da sua conta.", "sucesso");
  };

  // ==========================================================
  // CARREGAR POSTS
  // ==========================================================

  const carregarPosts = async () => {
    setCarregandoPosts(true);

    try {
      const resposta = await fetch(POSTS_API);

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      const dados = await resposta.json();

      if (Array.isArray(dados)) {
        // Mais recentes primeiro
        const ordenados = [...dados].sort(
          (a: Post, b: Post) =>
            new Date(b.data).getTime() - new Date(a.data).getTime()
        );

        setPosts(ordenados);
      }
    } catch (error) {
      console.error("Erro ao carregar posts:", error);

      mostrarMensagem("Não foi possível carregar as publicações.", "erro");
    } finally {
      setCarregandoPosts(false);
    }
  };

  // ==========================================================
  // PUBLICAR POST
  // ==========================================================

  const publicarPost = async () => {
    if (!usuarioLogado) {
      mostrarMensagem("Faça login para publicar.", "erro");

      return;
    }

    const titulo = tituloPost.trim();

    const conteudo = conteudoPost.trim();

    if (!titulo) {
      mostrarMensagem("Digite um título para a publicação.", "erro");

      return;
    }

    if (!conteudo) {
      mostrarMensagem("Digite o conteúdo da publicação.", "erro");

      return;
    }

    setPostEnviando(true);

    try {
      const resposta = await fetch(POSTS_API, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Accept: "application/json",
        },

        body: JSON.stringify({
          titulo: titulo,

          conteudo: conteudo,

          autor: usuarioLogado.nome,

          autorId: usuarioLogado.id,

          data: new Date().toISOString(),

          curtidas: 0,
        }),
      });

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      const novoPost = await resposta.json();

      // Coloca imediatamente no topo
      setPosts((anteriores) => [novoPost, ...anteriores]);

      setTituloPost("");
      setConteudoPost("");

      mostrarMensagem("🎉 Publicação criada com sucesso!", "sucesso");
    } catch (error) {
      console.error("Erro ao publicar:", error);

      mostrarMensagem("Não foi possível publicar o post.", "erro");
    } finally {
      setPostEnviando(false);
    }
  };

  // ==========================================================
  // CURTIR POST
  // ==========================================================

  const curtirPost = async (post: Post) => {
    if (!usuarioLogado) {
      mostrarMensagem("Faça login para curtir.", "erro");

      return;
    }

    if (curtindo === post.id) {
      return;
    }

    setCurtindo(post.id);

    try {
      const quantidadeAtual = Number(post.curtidas) || 0;

      const novaQuantidade = quantidadeAtual + 1;

      const resposta = await fetch(`${POSTS_API}/${post.id}`, {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",

          Accept: "application/json",
        },

        body: JSON.stringify({
          curtidas: novaQuantidade,
        }),
      });

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      const postAtualizado = await resposta.json();

      setPosts((anteriores) =>
        anteriores.map((item) => (item.id === post.id ? postAtualizado : item))
      );
    } catch (error) {
      console.error("Erro ao curtir:", error);

      mostrarMensagem("Não foi possível registrar a curtida.", "erro");
    } finally {
      setCurtindo(null);
    }
  };

  // ==========================================================
  // EXCLUIR POST
  // ==========================================================

  const excluirPost = async (post: Post) => {
    if (!usuarioLogado) {
      return;
    }

    // --------------------------------------------------------
    // VERIFICAR AUTOR
    // --------------------------------------------------------

    if (post.autorId !== usuarioLogado.id) {
      mostrarMensagem(
        "Você só pode excluir suas próprias publicações.",
        "erro"
      );

      return;
    }

    const confirmar = window.confirm(
      "Tem certeza que deseja excluir esta publicação?"
    );

    if (!confirmar) {
      return;
    }

    try {
      const resposta = await fetch(`${POSTS_API}/${post.id}`, {
        method: "DELETE",

        headers: {
          Accept: "application/json",
        },
      });

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      // ------------------------------------------------------
      // REMOVER DA TELA
      // ------------------------------------------------------

      setPosts((anteriores) =>
        anteriores.filter((item) => item.id !== post.id)
      );

      mostrarMensagem("Publicação excluída.", "sucesso");
    } catch (error) {
      console.error("Erro ao excluir post:", error);

      mostrarMensagem("Não foi possível excluir a publicação.", "erro");
    }
  };

  // ==========================================================
  // EXCLUIR CONTA
  // ==========================================================

  const excluirConta = async () => {
    if (!usuarioLogado) {
      return;
    }

    const confirmar = window.confirm(
      "Tem certeza que deseja excluir sua conta? Essa ação não poderá ser desfeita."
    );

    if (!confirmar) {
      return;
    }

    try {
      const resposta = await fetch(`${USUARIOS_API}/${usuarioLogado.id}`, {
        method: "DELETE",

        headers: {
          Accept: "application/json",
        },
      });

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      localStorage.removeItem("usuario_logado");

      setUsuarioLogado(null);

      setPosts([]);

      setTela("login");

      mostrarMensagem("Sua conta foi excluída.", "sucesso");
    } catch (error) {
      console.error("Erro ao excluir conta:", error);

      mostrarMensagem("Não foi possível excluir sua conta.", "erro");
    }
  };

  // ==========================================================
  // TESTAR API
  // ==========================================================

  const testarAPI = async () => {
    try {
      const usuarios = await fetch(USUARIOS_API);

      const posts = await fetch(POSTS_API);

      if (!usuarios.ok || !posts.ok) {
        throw new Error("Uma das APIs retornou erro.");
      }

      mostrarMensagem(
        "✅ MockAPI conectada! Usuários e posts estão funcionando.",
        "sucesso"
      );
    } catch (error) {
      console.error("Erro de conexão:", error);

      mostrarMensagem(
        "❌ Não foi possível conectar aos recursos da MockAPI.",
        "erro"
      );
    }
  };

  // ==========================================================
  // FORMATAR DATA
  // ==========================================================

  const formatarData = (data: string) => {
    try {
      return new Date(data).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      });
    } catch {
      return data;
    }
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="app">
      {/* =====================================================
          ESTILOS
      ====================================================== */}

      <style>{`

        @import url(
          'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Patrick+Hand&display=swap'
        );

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family:
            'Patrick Hand',
            cursive,
            sans-serif;
          background:
            #FCF4D7;
        }

        button,
        input,
        textarea {
          font-family:
            'Patrick Hand',
            cursive,
            sans-serif;
        }

        button {
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .app {
          min-height: 100vh;

          background:
            radial-gradient(
              circle at top left,
              #FFFCE0,
              #FCF4D7 45%,
              #E7C8A0
            );

          color: #4A3E3D;
        }

        .container {
          width: 100%;
          max-width: 1100px;
          margin: auto;
          padding: 25px;
        }

        .auth-container {
          min-height: 100vh;

          display: flex;
          align-items: center;
          justify-content: center;

          padding: 20px;
        }

        .auth-card {
          width: 100%;
          max-width: 470px;

          padding: 40px;

          background:
            rgba(
              255,
              252,
              224,
              0.96
            );

          border:
            3px solid #E7C8A0;

          border-radius: 30px;

          box-shadow:
            0 20px 60px
            rgba(
              92,
              70,
              54,
              0.15
            );
        }

        .logo {
          font-family:
            'Caveat',
            cursive;

          font-size: 48px;

          text-align: center;

          color: #5C4636;

          margin:
            0 0 5px;
        }

        .subtitle {
          text-align: center;

          font-size: 18px;

          color: #8A6D55;

          margin:
            0 0 30px;
        }

        .field {
          margin-bottom: 18px;
        }

        label {
          display: block;

          margin-bottom: 6px;

          font-size: 15px;

          font-weight: bold;

          color: #7A624E;
        }

        input,
        textarea {
          width: 100%;

          border:
            2px solid #E7C8A0;

          border-radius: 14px;

          background: #FFFCE0;

          color: #4A3E3D;

          font-size: 18px;

          padding:
            13px 15px;

          outline: none;
        }

        textarea {
          min-height: 120px;

          resize: vertical;
        }

        input:focus,
        textarea:focus {
          border-color:
            #D4A373;

          box-shadow:
            0 0 0 3px
            rgba(
              212,
              163,
              115,
              0.15
            );
        }

        .primary-button {
          width: 100%;

          border: none;

          border-radius: 14px;

          background:
            #D4A373;

          color:
            #FFFCE0;

          font-size: 20px;

          padding: 14px;

          margin-top: 8px;

          box-shadow:
            0 6px 18px
            rgba(
              212,
              163,
              115,
              0.35
            );

          transition:
            0.2s;
        }

        .primary-button:hover {
          transform:
            translateY(-2px);

          filter:
            brightness(0.95);
        }

        .secondary-button {
          width: 100%;

          border:
            2px solid #D4A373;

          border-radius: 14px;

          background:
            transparent;

          color:
            #8A6D55;

          font-size: 17px;

          padding: 11px;

          margin-top: 12px;
        }

        .danger-button {
          border: none;

          border-radius: 12px;

          background:
            #A95A4E;

          color:
            white;

          padding:
            10px 16px;

          font-size: 16px;
        }

        .alert {
          padding: 13px;

          border-radius: 14px;

          margin-bottom: 20px;

          text-align: center;

          font-size: 17px;
        }

        .alert-success {
          background:
            #FAEDCD;

          border:
            2px solid #E7C8A0;

          color:
            #5C4636;
        }

        .alert-error {
          background:
            #F5E3DE;

          border:
            2px solid #E5C5BC;

          color:
            #7A2E22;
        }

        /* ===================================================
           HEADER
        =================================================== */

        .topbar {
          background:
            rgba(
              255,
              252,
              224,
              0.92
            );

          border-bottom:
            2px solid #E7C8A0;

          position:
            sticky;

          top: 0;

          z-index: 10;

          backdrop-filter:
            blur(10px);
        }

        .topbar-content {
          max-width: 1100px;

          margin: auto;

          padding:
            15px 25px;

          display: flex;

          align-items: center;

          justify-content:
            space-between;

          gap: 20px;
        }

        .brand {
          font-family:
            'Caveat',
            cursive;

          font-size: 34px;

          color:
            #5C4636;
        }

        .user-area {
          display: flex;

          align-items: center;

          gap: 12px;
        }

        .user-name {
          font-size: 17px;

          color:
            #7A624E;
        }

        /* ===================================================
           FEED
        =================================================== */

        .feed {
          max-width: 760px;

          margin:
            30px auto;
        }

        .welcome {
          background:
            #FFFCE0;

          border:
            2px solid #E7C8A0;

          border-radius:
            24px;

          padding:
            25px;

          margin-bottom:
            22px;

          box-shadow:
            0 10px 30px
            rgba(
              92,
              70,
              54,
              0.08
            );
        }

        .welcome h2 {
          font-family:
            'Caveat',
            cursive;

          font-size: 34px;

          margin:
            0 0 8px;

          color:
            #5C4636;
        }

        .welcome p {
          margin: 0;

          font-size: 18px;

          line-height: 1.5;
        }

        .post-form {
          background:
            #FFFCE0;

          border:
            2px solid #E7C8A0;

          border-radius:
            24px;

          padding:
            25px;

          margin-bottom:
            25px;

          box-shadow:
            0 10px 30px
            rgba(
              92,
              70,
              54,
              0.08
            );
        }

        .post-form h2 {
          font-family:
            'Caveat',
            cursive;

          font-size: 30px;

          margin:
            0 0 18px;

          color:
            #5C4636;
        }

        .post {
          background:
            rgba(
              255,
              252,
              224,
              0.96
            );

          border:
            2px solid #E7C8A0;

          border-radius:
            24px;

          padding:
            25px;

          margin-bottom:
            20px;

          box-shadow:
            0 10px 30px
            rgba(
              92,
              70,
              54,
              0.08
            );
        }

        .post-header {
          display: flex;

          align-items: center;

          justify-content:
            space-between;

          gap: 10px;

          margin-bottom:
            15px;
        }

        .author {
          display: flex;

          align-items: center;

          gap: 10px;
        }

        .avatar {
          width: 42px;

          height: 42px;

          border-radius:
            50%;

          display: flex;

          align-items: center;

          justify-content:
            center;

          background:
            #D4A373;

          color:
            white;

          font-size: 20px;
        }

        .author-name {
          font-weight:
            bold;

          font-size: 18px;
        }

        .post-date {
          color:
            #9A806B;

          font-size: 14px;
        }

        .post-title {
          font-family:
            'Caveat',
            cursive;

          font-size: 31px;

          color:
            #5C4636;

          margin:
            0 0 10px;
        }

        .post-content {
          font-size: 18px;

          line-height: 1.6;

          white-space:
            pre-wrap;

          color:
            #5C4636;

          margin-bottom:
            20px;
        }

        .post-actions {
          display: flex;

          align-items: center;

          justify-content:
            space-between;

          border-top:
            1px solid #E7C8A0;

          padding-top:
            15px;
        }

        .like-button {
          border: none;

          background:
            transparent;

          color:
            #8A6D55;

          font-size: 18px;

          padding: 8px 12px;

          border-radius: 10px;
        }

        .like-button:hover {
          background:
            #FAEDCD;
        }

        .delete-button {
          border: none;

          background:
            transparent;

          color:
            #A95A4E;

          font-size: 15px;

          padding: 8px;
        }

        .empty-feed {
          background:
            #FFFCE0;

          border:
            2px dashed #E7C8A0;

          border-radius:
            22px;

          padding:
            35px;

          text-align:
            center;

          color:
            #8A6D55;

          font-size: 18px;
        }

        .loading {
          text-align: center;

          padding: 30px;

          font-size: 19px;

          color:
            #8A6D55;
        }

        .footer-actions {
          margin-top: 30px;

          padding:
            20px;

          text-align: center;
        }

        .api-button {
          border:
            1px dashed #D4A373;

          background:
            transparent;

          border-radius:
            12px;

          padding:
            9px 15px;

          color:
            #8A6D55;

          font-size: 15px;
        }

        /* ===================================================
           RESPONSIVO
        =================================================== */

        @media (max-width: 650px) {

          .auth-card {
            padding: 25px;
          }

          .logo {
            font-size: 40px;
          }

          .topbar-content {
            padding:
              12px 15px;
          }

          .brand {
            font-size: 27px;
          }

          .user-name {
            display: none;
          }

          .container {
            padding: 15px;
          }

          .feed {
            margin-top: 20px;
          }

          .post,
          .post-form,
          .welcome {
            padding: 20px;
          }

          .post-header {
            align-items:
              flex-start;
          }

          .post-date {
            font-size: 12px;
          }
        }

      `}</style>

      {/* =====================================================
          LOGIN / CADASTRO
      ====================================================== */}

      {tela !== "feed" && (
        <div className="auth-container">
          <div className="auth-card">
            <h1 className="logo">Cuidando da Mente</h1>

            <p className="subtitle">
              📖 seu espaço de leitura, reflexão e conexão
            </p>

            {/* ---------------------------------------------
                MENSAGEM
            --------------------------------------------- */}

            {mensagem.texto && (
              <div
                className={
                  mensagem.tipo === "erro"
                    ? "alert alert-error"
                    : "alert alert-success"
                }
              >
                {mensagem.texto}
              </div>
            )}

            {/* =============================================
                LOGIN
            ============================================== */}

            {tela === "login" && (
              <form onSubmit={fazerLogin}>
                <div className="field">
                  <label>E-mail</label>

                  <input
                    type="email"
                    value={email}
                    placeholder="seu@email.com"
                    autoComplete="email"
                    disabled={carregando}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Senha</label>

                  <input
                    type="password"
                    value={senha}
                    placeholder="Sua senha"
                    autoComplete="current-password"
                    disabled={carregando}
                    onChange={(e) => setSenha(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={carregando}
                >
                  {carregando ? "Entrando..." : "Entrar"}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setTela("cadastro");

                    setMensagem({
                      texto: "",
                      tipo: "",
                    });
                  }}
                >
                  Criar uma conta
                </button>

                <div
                  style={{
                    textAlign: "center",
                    marginTop: "20px",
                  }}
                >
                  <button
                    type="button"
                    className="api-button"
                    onClick={testarAPI}
                  >
                    🔌 Testar conexão com a MockAPI
                  </button>
                </div>
              </form>
            )}

            {/* =============================================
                CADASTRO
            ============================================== */}

            {tela === "cadastro" && (
              <form onSubmit={cadastrar}>
                <div className="field">
                  <label>Nome</label>

                  <input
                    type="text"
                    value={nome}
                    placeholder="Seu nome"
                    autoComplete="name"
                    disabled={carregando}
                    onChange={(e) => setNome(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>E-mail</label>

                  <input
                    type="email"
                    value={email}
                    placeholder="seu@email.com"
                    autoComplete="email"
                    disabled={carregando}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Senha</label>

                  <input
                    type="password"
                    value={senha}
                    placeholder="Mínimo 6 caracteres"
                    autoComplete="new-password"
                    disabled={carregando}
                    onChange={(e) => setSenha(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={carregando}
                >
                  {carregando ? "Criando conta..." : "Criar minha conta"}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  disabled={carregando}
                  onClick={() => {
                    setTela("login");

                    setMensagem({
                      texto: "",
                      tipo: "",
                    });
                  }}
                >
                  Já tenho uma conta
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =====================================================
          FEED
      ====================================================== */}

      {tela === "feed" && usuarioLogado && (
        <>
          {/* ===============================================
                TOPO
            ================================================ */}

          <header className="topbar">
            <div className="topbar-content">
              <div className="brand">Cuidando da Mente 📖</div>

              <div className="user-area">
                <span className="user-name">Olá, {usuarioLogado.nome}</span>

                <button
                  className="secondary-button"
                  style={{
                    width: "auto",
                    margin: 0,
                    padding: "8px 14px",
                  }}
                  onClick={sair}
                >
                  Sair
                </button>
              </div>
            </div>
          </header>

          <main className="container">
            {/* =============================================
                  MENSAGEM
              ============================================== */}

            {mensagem.texto && (
              <div
                className={
                  mensagem.tipo === "erro"
                    ? "alert alert-error"
                    : "alert alert-success"
                }
              >
                {mensagem.texto}
              </div>
            )}

            <div className="feed">
              {/* ===========================================
                    BOAS-VINDAS
                ============================================ */}

              <section className="welcome">
                <h2>Bem-vindo(a), {usuarioLogado.nome}! 🌿</h2>

                <p>
                  Este é o seu espaço para compartilhar pensamentos, leituras e
                  reflexões.
                </p>
              </section>

              {/* ===========================================
                    CRIAR POST
                ============================================ */}

              <section className="post-form">
                <h2>O que você gostaria de compartilhar?</h2>

                <div className="field">
                  <label>Título</label>

                  <input
                    type="text"
                    value={tituloPost}
                    placeholder="Título da publicação"
                    disabled={postEnviando}
                    onChange={(e) => setTituloPost(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Conteúdo</label>

                  <textarea
                    value={conteudoPost}
                    placeholder="Escreva sua reflexão, recomendação de livro ou pensamento..."
                    disabled={postEnviando}
                    onChange={(e) => setConteudoPost(e.target.value)}
                  />
                </div>

                <button
                  className="primary-button"
                  disabled={postEnviando}
                  onClick={publicarPost}
                >
                  {postEnviando ? "Publicando..." : "✨ Publicar"}
                </button>
              </section>

              {/* ===========================================
                    FEED
                ============================================ */}

              <section>
                {carregandoPosts && (
                  <div className="loading">📚 Carregando publicações...</div>
                )}

                {!carregandoPosts && posts.length === 0 && (
                  <div className="empty-feed">
                    <div
                      style={{
                        fontSize: "42px",
                        marginBottom: "10px",
                      }}
                    >
                      📖
                    </div>
                    Ainda não há publicações.
                    <br />
                    Seja a primeira pessoa a compartilhar alguma coisa!
                  </div>
                )}

                {!carregandoPosts &&
                  posts.map((post) => {
                    const souAutor = post.autorId === usuarioLogado.id;

                    return (
                      <article className="post" key={post.id}>
                        {/* -----------------------------
                                CABEÇALHO
                            ------------------------------ */}

                        <div className="post-header">
                          <div className="author">
                            <div className="avatar">
                              {post.autor?.charAt(0)?.toUpperCase() || "👤"}
                            </div>

                            <div>
                              <div className="author-name">
                                {post.autor || "Usuário"}
                              </div>

                              <div className="post-date">
                                {formatarData(post.data)}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* -----------------------------
                                TÍTULO
                            ------------------------------ */}

                        <h2 className="post-title">{post.titulo}</h2>

                        {/* -----------------------------
                                CONTEÚDO
                            ------------------------------ */}

                        <div className="post-content">{post.conteudo}</div>

                        {/* -----------------------------
                                AÇÕES
                            ------------------------------ */}

                        <div className="post-actions">
                          <button
                            className="like-button"
                            disabled={curtindo === post.id}
                            onClick={() => curtirPost(post)}
                          >
                            {curtindo === post.id ? "❤️..." : "❤️"}{" "}
                            {Number(post.curtidas) || 0}{" "}
                            {Number(post.curtidas) === 1
                              ? "curtida"
                              : "curtidas"}
                          </button>

                          {/* -------------------------
                                  EXCLUIR
                              -------------------------- */}

                          {souAutor && (
                            <button
                              className="delete-button"
                              onClick={() => excluirPost(post)}
                            >
                              🗑️ Excluir
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
              </section>

              {/* ===========================================
                    RODAPÉ
                ============================================ */}

              <div className="footer-actions">
                <button className="api-button" onClick={carregarPosts}>
                  🔄 Atualizar feed
                </button>{" "}
                <button className="api-button" onClick={testarAPI}>
                  🔌 Testar MockAPI
                </button>
                <br />
                <button
                  className="danger-button"
                  style={{
                    marginTop: "20px",
                  }}
                  onClick={excluirConta}
                >
                  Excluir minha conta
                </button>
              </div>
            </div>
          </main>
        </>
      )}
    </div>
  );
}
