// サイトと持ち主の情報。名前・肩書き・経歴・リンクなどはここだけを直せば、サイト全体に反映される
// - ここに画像の import は書かない（astro.config.mjs からも読むため）。アバターは src/images/ のファイル名で指定する
// - 背景の地球（経歴のページ）の始点と終点も、ここで決める

export const site = {
  /** サイトの名前。ヘッダーの [ ] の中、ページのタイトル、ヒーローのウィンドウの題に出る */
  name: "techpanda",
  /** 公開する URL（末尾の / なし） */
  url: "https://techpanda.netlify.app",
  /** 検索結果やリンクの共有で出る、サイトの説明 */
  description: "フロントエンドエンジニア Koki Miyakubo のポートフォリオ。備忘録・作品・経歴。",
  /** 検索エンジンに載せないなら true（全ページに noindex を付ける） */
  noindex: true,
};

export const profile = {
  /** 表示する名前 */
  name: "Koki Miyakubo",
  /** ヒーローのコードの変数名・ファイル名（koki.ts）・プロンプトのユーザー名に使う。英小文字と数字 */
  handle: "koki",
  /** 肩書き（英語。ヒーローと経歴のページに出る） */
  role: "Frontend Engineer",
  /** 住んでいる所（英語。ヒーローのコードの location に出る） */
  location: "Tokyo",
  /** 仕事の内容（ヒーローのコードの work に出る） */
  work: "Web フロントエンド",
  /** エンジニアを始めた年（ヒーローのコードの since に出る） */
  since: 2015,
  /** 自己紹介の文（ヒーローの出力に出る）。経歴の要約（headline）と同じことを書かない。履歴書の口調（〜を務めました・〜に取り組んでいます）にせず、人柄が分かる落ち着いた書き方で、2文くらいに収める。好みや性格は決めつけず、していることを書く（2026-12-24、所有者の言葉を元にした） */
  bio: "仕事では Web 制作を中心にしてきました。気になる技術があると、休みの日に自分で触ったり、情報を集めたりしています。",
  /** ホームの「経歴」に出す1行 */
  headline: "フロントエンドを約10年。直近の現場ではテックリードを担当しました",
  /** アバターの画像。src/images/ に置いたファイルの名前 */
  avatar: "img-avatar-illust.png",
};

export const links = {
  /** フッターの「GitHub」。空の文字列にすると出ない（プロフィールを整えるまで外している） */
  github: "",
  /** フッターの「ソースコード」。空の文字列にすると出ない（リポジトリを整えるまで外している） */
  source: "",
};

export interface Strength {
  title: string;
  text: string;
  /** 強みの裏づけになる作品や記事（サイトの中のリンク） */
  proof?: { label: string; href: string };
}

/** 強み（経歴のページ）。text は1〜2文に収める。スキルシートの自己PRを、ポートフォリオの口調（どう働くか）に直したもの。顧客が推測できる言葉は書かない */
export const strengths: Strength[] = [
  {
    title: "大規模サイトを、事故を出さずに速く回す",
    text: "独自 CMS の仕組みを理解したうえで公開前の検証と動作確認を重ね、更新の多い大規模サイトで、チームの「事故ゼロ」の活動に関わってきました。",
  },
  {
    title: "チームが動きやすい仕組みを作る",
    text: "メンバーのスキルと希望を聞いて案件を割り振り、制作ガイドラインや新人向けの教材、社内ルールを、次の人が迷わない形に整えてきました。",
  },
  {
    title: "新しい技術を自分で身につけて、実務に使う",
    text: "Vue.js は仕事と私生活のあいだに学習の時間を組み込んで身につけ、実務で2年使いました。2026年からは AI エージェントを取り入れて開発し、設計と検証は自分で確かめています。",
    proof: { label: "テックの栞", href: "/works/tech-shiori/" },
  },
];

export interface SkillGroup {
  label: string;
  items: string[];
}

/** 使える技術（経歴のページ。package.json に見立てて出す）。年数などの詳細はスキルシートに任せる */
export const skills: SkillGroup[] = [
  { label: "実務", items: ["HTML", "CSS / SCSS", "JavaScript", "jQuery", "TypeScript", "React / Next.js", "Vue.js", "EJS"] },
  {
    label: "個人開発",
    items: ["Astro", "Next.js", "React", "TypeScript", "Python", "Tailwind CSS", "Vitest", "GitHub Actions"],
  },
  { label: "AI", items: ["Claude Code", "Codex CLI", "Antigravity CLI"] },
  { label: "デザイン", items: ["Figma", "Photoshop", "Illustrator", "XD"] },
  { label: "管理", items: ["Git", "Backlog", "Notion"] },
];

export interface Period {
  /** yyyy-mm */
  from: string;
  /** yyyy-mm。無ければ「現在」 */
  to?: string;
  title: string;
  /** 役割や中身の補足 */
  note?: string;
  /** 作品のページなど、サイトの中のリンク */
  href?: string;
}

/**
 * 経歴のページ。「仕事」「個人開発」「それ以前」に分けて見せる（2026-12-23）
 * - 会社名と顧客名は書かない。案件はスキルシートの職務経歴を短くしたもの
 * - 案件は新しい順に書く
 */
export const employment = {
  from: "2015-04",
  title: "SES の会社に在籍",
  note: "フロントエンドエンジニア",
  projects: [
    { from: "2023-04", to: "2026-01", title: "動画ポータルサイトなどのリニューアル、制作ガイドラインの刷新", note: "テックリード、コーダー" },
    { from: "2020-07", to: "2023-02", title: "不動産系のプロモーションサイトの制作・保守運用", note: "コーダー、新人教育" },
    { from: "2015-10", to: "2020-06", title: "通信系の大規模サイトなどの制作・保守運用", note: "ディレクター、コーダー、サブリーダー" },
    { from: "2015-04", to: "2015-09", title: "入社後の研修", note: "Web 制作の基礎" },
  ] as Period[],
};

/** 個人開発。在籍しながら取り組んでいるもの。新しい順に書く */
export const sideProjects: Period[] = [
  { from: "2026-09", title: "テックの栞", note: "テックニュースのダイジェストを毎日自動で公開するサイト", href: "/works/tech-shiori/" },
  { from: "2026-02", title: "情報収集と記録の自動化", note: "ニュースを集め、AI で要約し、検査を通ったものだけを公開する仕組み" },
];

/** IT の仕事の前。git log --oneline に見立てて、新しい順に書く */
export const before: string[] = ["陸上自衛隊", "建築関連の会社", "専門学校（インテリアデザイン）を卒業"];

/**
 * 背景の地球で、足跡が歩く道の始点と終点。経度・緯度は度（東経・北緯が正）。label は地図に出る文字（英数字）
 * 寄ったときに映るのは日本のあたりだけなので、日本の外の地点にするなら src/scripts/bg/globe.ts の JAPAN と ZOOM_MAX も直す
 */
export const journey = {
  from: { lon: 131.42, lat: 31.91, label: "miyazaki" },
  to: { lon: 139.69, lat: 35.69, label: "tokyo now" },
};
