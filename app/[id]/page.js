"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function QuestionDetail() {
  const params = useParams();
  const id = params.id;

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [author, setAuthor] = useState("");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function getDetails() {
    try {
      const questionResponse = await fetch(`${API}/questions/${id}`);
      const questionData = await questionResponse.json();

      if (!questionResponse.ok) {
        throw new Error(questionData.errorMessage || "Асуулт олдсонгүй");
      }

      const answersResponse = await fetch(`${API}/questions/${id}/answers`);
      const answersData = await answersResponse.json();

      if (!answersResponse.ok) {
        throw new Error(
          answersData.errorMessage || "Хариулт авахад алдаа гарлаа",
        );
      }

      setQuestion(questionData);
      setAnswers(answersData);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function addAnswer(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/questions/${id}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, answer }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.errorMessage || "Хариулт нэмэхэд алдаа гарлаа");
      }

      setAuthor("");
      setAnswer("");
      await getDetails();
      setMessage("Хариулт амжилттай нэмэгдлээ.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    getDetails();
    const interval = setInterval(getDetails, 5000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return <main className="container py-10 muted">Ачаалж байна...</main>;
  }

  if (!question) {
    return (
      <main className="container py-10">
        <Link href="/" className="link">
          ← Бүх асуулт
        </Link>
        <p className="mt-6 text-red-600">{message || "Асуулт олдсонгүй"}</p>
      </main>
    );
  }

  return (
    <main className="container py-10">
      <Link href="/" className="link">
        ← Бүх асуулт
      </Link>

      <section className="card mt-6">
        <p className="text-sm muted">{question.student}</p>
        <h1 className="mt-3 text-2xl font-bold">{question.question}</h1>
        <p className="mt-4 text-sm">
          {question.answered ? "Хариулсан ✓" : "Хариулт хүлээж байна"}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold">
          Хариултууд ({answers.length})
        </h2>
        <div className="space-y-3">
          {answers.map((item) => (
            <article key={item.answerId} className="card">
              <p className="font-semibold">{item.author}</p>
              <p className="mt-2 whitespace-pre-wrap">{item.answer}</p>
            </article>
          ))}
          {answers.length === 0 && (
            <p className="muted">Одоогоор хариулт алга.</p>
          )}
        </div>
      </section>

      <form onSubmit={addAnswer} className="card mt-8 space-y-4">
        <h2 className="text-xl font-semibold">Хариулт бичих</h2>
        <input
          className="field"
          placeholder="Таны нэр"
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          required
        />
        <textarea
          className="field min-h-28 resize-y"
          placeholder="Хариултаа бичнэ үү..."
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          required
        />
        <button className="primary" disabled={saving}>
          {saving ? "Илгээж байна..." : "Хариулт илгээх"}
        </button>
        {message && <p className="text-sm text-violet-700">{message}</p>}
      </form>
    </main>
  );
}
