import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, ClipboardCheck, Handshake } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { getAssessment } from "@/lib/repository";

const STEPS = [
  { icon: ClipboardCheck, title: "いまの体のことを入力", text: "つらい動作と「これがあれば働ける」と思うサポートを選びます（4問・約1分）" },
  { icon: Briefcase, title: "「ここなら可能かも」な職場", text: "必要なサポートを用意できる職場が見つかります" },
  { icon: Handshake, title: "お試しで働いてみる", text: "職場が先に示す条件・過去の事例・確認テストで自分にできそうか確かめてから、お試しに申し込めます" },
];

export default function Home() {
  const [hasAssessment, setHasAssessment] = useState(false);
  useEffect(() => {
    getAssessment().then((a) => setHasAssessment(!!a));
  }, []);

  return (
    <>
      <Header />
      <main className="px-5 pb-10 pt-8">
        <p className="inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand">
          立つ・歩く仕事をつづけたい人へ
        </p>
        <h2 className="mt-4 text-[28px] font-bold leading-tight">
          まだ働きたい。
          <br />
          その気持ちに合う職場を、
          <br />
          一緒に探そう。
        </h2>
        <p className="mt-4 text-muted">
          ひとりが知っている世界は、ほんの一部。
          <br />
          あなたが見たことのない場所に、「サポートがあれば、まだできる」を受け止めてくれる職場があります。
          <br />
          働ける場所があるのに、あきらめてしまうことをなくしたい。
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Button asChild size="lg">
            <Link to="/check">
              いまの体のことを入力する <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
          {hasAssessment && (
            <Button asChild size="lg" variant="outline">
              <Link to="/result">前回の結果を見る</Link>
            </Button>
          )}
        </div>

        <ol className="mt-10 grid gap-3 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="rounded-3xl border border-line bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-bold text-muted">STEP {i + 1}</span>
              </div>
              <p className="mt-3 font-bold">{title}</p>
              <p className="mt-1 text-[15px] text-muted">{text}</p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-center text-sm text-muted">
          入力した内容はこの端末の中だけに保存されます。
        </p>
      </main>
    </>
  );
}
