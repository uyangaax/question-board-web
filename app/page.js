"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [questions, setQuestions] = useState([]);
  const [student, setStudent] = useState("");
  const [question, setQuestion] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function getQuestions() {
    try {
      const response = await fetch(`${API}/questions`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.errorMessage || "Асуулт авахад алдаа гарлаа");
      }

      setQuestions(data);
      setMessage("");
    } catch (error) {
      setMessage(
        "Backend-тэй холбогдож чадсангүй. Backend ажиллаж байгаа эсэхийг шалгаарай.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function addQuestion(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student, question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.errorMessage || "Асуулт нэмэхэд алдаа гарлаа");
      }

      setStudent("");
      setQuestion("");
      await getQuestions();
      setMessage("Асуулт амжилттай нэмэгдлээ.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteQuestion(id) {
    const accepted = window.confirm("Энэ асуултыг устгах уу?");
    if (!accepted) return;

    try {
      const response = await fetch(`${API}/questions/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.errorMessage || "Устгахад алдаа гарлаа");
      }

      await getQuestions();
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    getQuestions();
    const interval = setInterval(getQuestions, 5000);
    return () => clearInterval(interval);
  }, []);

  const pendingQuestions = questions.filter((item) => !item.answered);
  const answeredQuestions = questions.filter((item) => item.answered);

  return (
    <main className="container py-10">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-black">
          Question Board
        </p>
        <h1 className="mt-2 text-3xl font-bold">Асуултын самбар 📮</h1>
        <p className="muted mt-2">
          Асуултаа үлдээгээрэй. Бусад хүмүүс хариулж болно.
        </p>
      </header>

      <form onSubmit={addQuestion} className="card mb-8 space-y-4">
        <h2 className="text-xl font-semibold">Шинэ асуулт</h2>
        <input
          className="field"
          placeholder="Таны нэр"
          value={student}
          onChange={(event) => setStudent(event.target.value)}
          required
        />
        <textarea
          className="field min-h-28 resize-y"
          placeholder="Асуултаа бичнэ үү..."
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
        />
        <button className="primary" disabled={saving}>
          {saving ? "Нэмж байна..." : "Асуулт "}
        </button>
        {message && <p className="text-sm text-black">{message}</p>}
      </form>

      {loading ? (
        <p className="muted">Ачаалж байна...</p>
      ) : (
        <div className="space-y-8">
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                Хариулаагүй ({pendingQuestions.length})
              </h2>
            </div>
            <div className="space-y-3">
              {pendingQuestions.map((item) => (
                <article key={item.id} className="card">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm muted">{item.student}</p>
                      <Link
                        className="mt-2 block font-semibold hover:text-black"
                        href={`/${item.id}`}
                      >
                        {item.question}
                      </Link>
                      <p className="mt-3 text-xs text-amber-600">
                        Хариулт хүлээж байна
                      </p>
                    </div>
                    <button
                      className="text-sm text-red-500"
                      onClick={() => deleteQuestion(item.id)}
                    >
                      Устгах
                    </button>
                  </div>
                </article>
              ))}
              {pendingQuestions.length === 0 && (
                <p className="muted">Хариулаагүй асуулт алга.</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold">
              Хариулсан ({answeredQuestions.length})
            </h2>
            <div className="space-y-3">
              {answeredQuestions.map((item) => (
                <article key={item.id} className="card">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm muted">{item.student}</p>
                      <Link
                        className="mt-2 block font-semibold hover:text-black"
                        href={`/${item.id}`}
                      >
                        {item.question}
                      </Link>
                      <p className="mt-3 text-xs text-green-600">Хариулсан </p>
                    </div>
                    <button
                      className="text-sm text-red-500"
                      onClick={() => deleteQuestion(item.id)}
                    >
                      Устгах
                    </button>
                  </div>
                </article>
              ))}
              {answeredQuestions.length === 0 && (
                <p className="muted">Хариулсан асуулт алга.</p>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
