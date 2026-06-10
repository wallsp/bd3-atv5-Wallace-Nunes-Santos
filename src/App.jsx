import { useEffect, useState } from "react";
import "./App.css";

import { db } from "./firebaseConfig";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  Timestamp,
} from "firebase/firestore";

function App() {
  const [rm, setRm] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [alunos, setAlunos] = useState([]);
  const [loading, setLoading] = useState(false);

  const alunosCollection = collection(
    db,
    "BD3SQL-Firestore"
  );

  async function listarAlunos() {
    try {
      setLoading(true);

      const dados = await getDocs(alunosCollection);

      const lista = dados.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setAlunos(lista);
    } catch (error) {
      console.error(error);
      alert("Erro ao carregar alunos.");
    } finally {
      setLoading(false);
    }
  }

  async function cadastrarAluno(e) {
    e.preventDefault();

    try {
      await addDoc(alunosCollection, {
        rm: rm.trim(),
        nome: nome.trim(),
        email: email.trim(),
        dataNascimento: Timestamp.fromDate(
          new Date(dataNascimento)
        ),
      });

      setRm("");
      setNome("");
      setEmail("");
      setDataNascimento("");

      await listarAlunos();

      alert("Aluno cadastrado com sucesso!");
    } catch (error) {
      console.error(error);
      alert("Erro ao cadastrar aluno.");
    }
  }

  async function excluirAluno(id) {
    const confirmar = window.confirm(
      "Deseja realmente excluir este aluno?"
    );

    if (!confirmar) return;

    try {
      await deleteDoc(
        doc(db, "BD3SQL-Firestore", id)
      );

      await listarAlunos();
    } catch (error) {
      console.error(error);
      alert("Erro ao excluir aluno.");
    }
  }

  useEffect(() => {
    listarAlunos();
  }, []);

  return (
    <div className="container">
      <header className="header">
        <h1>🎓 Cadastro de Alunos</h1>
      </header>

      <form
        onSubmit={cadastrarAluno}
        className="formulario"
      >
        <input
          type="text"
          placeholder="RM"
          value={rm}
          onChange={(e) => setRm(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Nome Completo"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="date"
          value={dataNascimento}
          onChange={(e) =>
            setDataNascimento(e.target.value)
          }
          required
        />

        <button type="submit">
          ➕ Cadastrar Aluno
        </button>
      </form>

      <div className="lista">
        <h2>
          📚 Alunos Cadastrados ({alunos.length})
        </h2>

        {loading ? (
          <p>Carregando...</p>
        ) : alunos.length === 0 ? (
          <p>Nenhum aluno cadastrado.</p>
        ) : (
          <div className="cards-container">
            {alunos.map((aluno) => (
              <div
                key={aluno.id}
                className="card"
              >
                <h3>{aluno.nome}</h3>

                <p>
                  <strong>RM:</strong>{" "}
                  {aluno.rm}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {aluno.email}
                </p>

                <p>
                  <strong>Nascimento:</strong>{" "}
                  {aluno.dataNascimento
                    ?.toDate()
                    .toLocaleDateString("pt-BR")}
                </p>

                <button
                  className="btnExcluir"
                  onClick={() =>
                    excluirAluno(aluno.id)
                  }
                >
                  🗑 Excluir
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;