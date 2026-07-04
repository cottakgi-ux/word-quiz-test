import Link from "next/link";

export default function Home() {
  return (
    <main className="container" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <section className="card" style={{ maxWidth: 720, textAlign: "center" }}>
        <h1 style={{ fontSize: 42, margin: "0 0 12px" }}>실시간 단어 찾기 게임</h1>
        <p className="small" style={{ fontSize: 18, marginBottom: 28 }}>
          강사가 주제를 선택하면 참가자들이 해당 주제의 단어를 클릭하는 실시간 게임입니다.
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link className="btn btn-blue" href="/teacher">강사용 화면</Link>
          <Link className="btn btn-green" href="/player">참가자 화면</Link>
        </div>
      </section>
    </main>
  );
}
