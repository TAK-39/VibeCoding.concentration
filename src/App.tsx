import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, ArrowLeft, Type, ZoomIn, AlignLeft, Clock, Send, FileText, CheckCircle } from "lucide-react";
import { stories } from "./data/stories";

export default function App() {
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  
  // 画面遷移ステート
  // "list" (一覧) -> "read" (読解&30秒タイマー) -> "summary" (要約入力) -> "answer" (解答確認)
  const [currentScreen, setCurrentScreen] = useState<"list" | "read" | "summary" | "answer">("list");

  // 読書設定のステート
  const [fontFamily, setFontFamily] = useState<"sans" | "serif">("serif");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg" | "xl">("lg");
  const [lineHeight, setLineHeight] = useState<"normal" | "relaxed" | "loose">("relaxed");

  // カウントダウンタイマー (秒数、小数点以下2桁)
  const [timeLeft, setTimeLeft] = useState<number>(30.00);

  // ユーザーの要約入力
  const [userSummary, setUserSummary] = useState<string>("");

  const selectedStory = stories.find((s) => s.id === selectedStoryId);

  // ストーリーが選択されたら、画面を"read"に、タイマーを30秒にセット
  const handleSelectStory = (storyId: string) => {
    setSelectedStoryId(storyId);
    setUserSummary("");
    setTimeLeft(30.00);
    setCurrentScreen("read");
  };

  // タイマーの処理
  useEffect(() => {
    if (currentScreen !== "read") return;

    const startTime = Date.now();
    const duration = 30000; // 30秒（30,000ミリ秒）

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, duration - elapsed);
      const remainingSeconds = remaining / 1000;
      setTimeLeft(remainingSeconds);

      if (remaining <= 0) {
        clearInterval(interval);
        // 30秒経過したら要約入力画面へ自動移行
        setCurrentScreen("summary");
      }
    }, 10); // 10ミリ秒単位で超精密に更新

    return () => clearInterval(interval);
  }, [currentScreen]);

  // 各画面でのスクロール位置リセット
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [currentScreen]);

  // 文字サイズクラスのマッピング
  const fontSizeClass = {
    sm: "text-sm sm:text-base",
    md: "text-base sm:text-lg",
    lg: "text-lg sm:text-xl",
    xl: "text-xl sm:text-2xl",
  }[fontSize];

  // 行間クラスのマッピング
  const lineHeightClass = {
    normal: "leading-normal",
    relaxed: "leading-relaxed",
    loose: "leading-loose",
  }[lineHeight];

  // 一覧に戻る処理
  const handleBackToList = () => {
    setSelectedStoryId(null);
    setCurrentScreen("list");
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] flex flex-col font-sans selection:bg-[#e5e5e5] selection:text-[#1a1a1a]" id="app-root">
      
      {/* 統合ヘッダー */}
      <header className="border-b border-[#ececec] bg-white/95 backdrop-blur-md sticky top-0 z-20 py-3.5 px-4 md:px-8 lg:px-12" id="header">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3" id="header-container">
          
          {/* 左側: 戻るボタン または ロゴ */}
          <div className="flex items-center space-x-3 min-w-0" id="header-left">
            {currentScreen !== "list" ? (
              <>
                <button
                  onClick={handleBackToList}
                  className="flex items-center space-x-1.5 hover:text-black hover:border-[#1a1a1a] transition-all text-xs text-[#555555] py-1.5 px-3 rounded-md border border-[#eaeaea] bg-white cursor-pointer shrink-0"
                  id="back-button-header"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>一覧に戻る</span>
                </button>
                <h1 className="text-sm md:text-base font-medium text-[#1a1a1a] truncate pl-2 border-l border-[#ececec]" id="header-story-title">
                  {selectedStory?.title}
                </h1>
              </>
            ) : (
              <div className="flex items-center space-x-3 cursor-pointer" onClick={handleBackToList} id="header-logo-container">
                <BookOpen className="w-5 h-5 text-[#404040]" id="header-icon" />
                <span className="font-sans font-medium tracking-wide text-sm text-[#404040]" id="header-title">
                  文章読解
                </span>
              </div>
            )}
          </div>

          {/* 右側: 調整コントロール (読書中、かつ読解画面のみ表示) */}
          {currentScreen === "read" && selectedStoryId ? (
            <div className="flex flex-wrap items-center gap-3 md:justify-end text-[11px] text-[#555555]" id="header-controls">
              
              {/* 超精密カウントダウンタイマー (無音、小数点第2位表示) */}
              <div className="flex items-center space-x-1.5 bg-red-50 border border-red-100 text-red-600 px-3 py-1.5 rounded-full font-mono text-xs font-semibold tracking-wider mr-2 animate-pulse" id="timer-display">
                <Clock className="w-3.5 h-3.5 text-red-500" />
                <span>残り時間: {timeLeft.toFixed(2)}秒</span>
              </div>

              {/* 書体 */}
              <div className="flex items-center space-x-1 bg-[#f5f5f5] p-0.5 rounded-md" id="font-family-toggle-container">
                <button
                  onClick={() => setFontFamily("serif")}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer font-serif ${
                    fontFamily === "serif" ? "bg-white text-black font-semibold shadow-sm" : "hover:text-black"
                  }`}
                  id="font-serif-btn"
                >
                  明朝
                </button>
                <button
                  onClick={() => setFontFamily("sans")}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer font-sans ${
                    fontFamily === "sans" ? "bg-white text-black font-semibold shadow-sm" : "hover:text-black"
                  }`}
                  id="font-sans-btn"
                >
                  ゴシック
                </button>
              </div>

              {/* サイズ */}
              <div className="flex items-center space-x-0.5 bg-[#f5f5f5] p-0.5 rounded-md" id="font-size-toggle-container">
                {(["sm", "md", "lg", "xl"] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setFontSize(size)}
                    className={`w-6 h-6 rounded flex items-center justify-center uppercase transition-colors cursor-pointer text-[10px] ${
                      fontSize === size ? "bg-white text-black font-semibold shadow-sm" : "hover:text-black"
                    }`}
                    id={`size-${size}-btn`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {/* 行間 */}
              <div className="flex items-center space-x-1 bg-[#f5f5f5] p-0.5 rounded-md" id="line-height-toggle-container">
                {(["normal", "relaxed", "loose"] as const).map((lh) => (
                  <button
                    key={lh}
                    onClick={() => setLineHeight(lh)}
                    className={`px-2.5 py-1 rounded transition-colors capitalize cursor-pointer ${
                      lineHeight === lh ? "bg-white text-black font-semibold shadow-sm" : "hover:text-black"
                    }`}
                    id={`line-height-${lh}-btn`}
                  >
                    {lh === "normal" ? "詰" : lh === "relaxed" ? "中" : "疎"}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#888888] font-mono" id="header-version">v1.1.0</div>
          )}

        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 w-full mx-auto" id="main-content">
        <AnimatePresence mode="wait">
          
          {currentScreen === "list" && (
            // 1. タイトル選択画面（ネタバレなし）
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="max-w-3xl mx-auto px-6 py-12 md:py-20 space-y-12"
              id="story-list-container"
            >
              <div className="space-y-3 text-center sm:text-left" id="list-welcome">
                <h1 className="text-2xl font-light tracking-wider text-[#1a1a1a]" id="welcome-title">
                  読解トレーニングを始める
                </h1>
                <p className="text-xs text-[#888888] tracking-widest leading-relaxed" id="welcome-subtitle">
                  タイトルを選択すると、30秒間の読解タイムが開始されます。その後、要約問題に挑戦しましょう。
                </p>
              </div>

              <div className="space-y-3" id="stories-grid">
                {stories.map((story) => (
                  <button
                    key={story.id}
                    onClick={() => handleSelectStory(story.id)}
                    className="w-full text-left p-6 bg-white border border-[#eaeaea] hover:border-[#1a1a1a] rounded-lg transition-all duration-300 flex justify-between items-center group cursor-pointer shadow-xs"
                    id={`story-btn-${story.id}`}
                  >
                    <div className="space-y-1" id={`story-info-${story.id}`}>
                      <h2 className="text-base font-medium text-[#2d2d2d] group-hover:text-black transition-colors" id={`story-title-${story.id}`}>
                        {story.title}
                      </h2>
                    </div>
                    <span className="text-xs text-[#aaaaaa] group-hover:text-[#1a1a1a] transition-colors tracking-widest font-mono shrink-0" id={`story-action-${story.id}`}>
                      START →
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {currentScreen === "read" && selectedStory && (
            // 2. 読解画面（0.5秒のフェードイン）
            <motion.div
              key="reader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }} // 要求通り「0.5秒程度のフェードで現れる」
              className="w-full flex flex-col min-h-[calc(100vh-65px)]"
              id="reader-container"
            >
              {/* プログレス・お知らせバー */}
              <div className="bg-[#f0f9ff] text-[#0369a1] text-xs text-center py-2 px-4 border-b border-[#e0f2fe]" id="reader-notice">
                📖 制限時間内に文章の内容を把握してください。30秒経過すると自動的に要約入力画面に移ります。
              </div>

              {/* 小説本文（画面サイズに合わせた可変余白・最大幅2nd設定） */}
              <div 
                className={`flex-1 w-full max-w-2xl mx-auto px-6 sm:px-10 md:px-16 lg:px-20 py-12 md:py-20 ${
                  fontFamily === "serif" ? "font-serif" : "font-sans"
                } ${fontSizeClass} ${lineHeightClass}`}
                id="reader-body"
              >
                <div className="whitespace-pre-line text-[#2d2d2d] selection:bg-[#dfdfdf]" id="reader-text">
                  {selectedStory.content}
                </div>
              </div>

              {/* フッター固定：タイマー表示 */}
              <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-[#ececec] py-4 px-6 md:px-12 z-10" id="reader-footer">
                <div className="max-w-4xl mx-auto flex justify-between items-center" id="reader-footer-container">
                  <div className="flex items-center space-x-2 text-xs text-[#888888]" id="reading-status-text">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                    <span>読解中... 時間が来ると自動遷移します</span>
                  </div>
                  <div className="text-sm font-mono font-bold text-red-600 bg-red-50 border border-red-100 py-1.5 px-4 rounded-md shadow-xs flex items-center space-x-2" id="footer-timer">
                    <Clock className="w-4 h-4 text-red-500" />
                    <span>残り: {timeLeft.toFixed(2)} 秒</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentScreen === "summary" && selectedStory && (
            // 3. 要約入力画面
            <motion.div
              key="summary"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-3xl mx-auto px-6 py-12 md:py-20 space-y-8"
              id="summary-container"
            >
              <div className="space-y-3 text-center sm:text-left" id="summary-header">
                <div className="inline-flex items-center space-x-2 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-medium" id="time-up-badge">
                  <Clock className="w-3.5 h-3.5" />
                  <span>30秒経過・タイムアップ</span>
                </div>
                <h1 className="text-2xl font-light tracking-wider text-[#1a1a1a]" id="summary-title">
                  文章の要約を入力する
                </h1>
                <p className="text-xs text-[#888888] tracking-widest leading-relaxed" id="summary-subtitle">
                  読んだ文章（「{selectedStory.title}」）の要点や伝えたかったことを、簡潔に自分の言葉でまとめてください。
                </p>
              </div>

              <div className="bg-white border border-[#eaeaea] rounded-lg p-6 space-y-4 shadow-xs" id="summary-input-card">
                <div className="flex items-center space-x-2 text-xs text-[#555555] font-medium" id="input-label-container">
                  <FileText className="w-4 h-4 text-[#888888]" />
                  <span>あなたの要約</span>
                </div>
                <textarea
                  value={userSummary}
                  onChange={(e) => setUserSummary(e.target.value)}
                  placeholder="ここに要約を記入してください（100〜200文字程度が目安です）"
                  className="w-full min-h-[160px] p-4 border border-[#e2e2e2] rounded-md focus:border-[#1a1a1a] focus:ring-1 focus:ring-[#1a1a1a] outline-none text-sm transition-all resize-y leading-relaxed"
                  id="summary-textarea"
                />
                <div className="flex items-center justify-between text-xs text-[#888888]" id="textarea-footer">
                  <span id="char-count">入力文字数: {userSummary.length} 文字</span>
                  <button
                    onClick={() => setCurrentScreen("answer")}
                    disabled={userSummary.trim().length === 0}
                    className={`flex items-center space-x-2 py-2 px-5 rounded-md text-xs tracking-wider transition-all shadow-xs cursor-pointer ${
                      userSummary.trim().length > 0
                        ? "bg-[#1a1a1a] hover:bg-black text-white"
                        : "bg-[#f5f5f5] text-[#aaaaaa] border border-[#eaeaea] cursor-not-allowed"
                    }`}
                    id="submit-summary-btn"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>完了して解答を確認する</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {currentScreen === "answer" && selectedStory && (
            // 4. 解答確認画面
            <motion.div
              key="answer"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl mx-auto px-6 py-12 md:py-20 space-y-10"
              id="answer-container"
            >
              <div className="space-y-3 text-center sm:text-left" id="answer-header">
                <div className="inline-flex items-center space-x-2 bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-xs font-medium" id="complete-badge">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>要約完了</span>
                </div>
                <h1 className="text-2xl font-light tracking-wider text-[#1a1a1a]" id="answer-title">
                  解答・要約の比較
                </h1>
                <p className="text-xs text-[#888888] tracking-widest leading-relaxed" id="answer-subtitle">
                  入力したあなたの要約と、あらかじめ設定された模範解答を比較してみましょう。
                </p>
              </div>

              {/* 比較カードエリア */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="comparison-grid">
                {/* ユーザーの要約 */}
                <div className="bg-white border border-[#eaeaea] rounded-lg p-6 flex flex-col justify-between space-y-4 shadow-xs" id="user-summary-card">
                  <div className="space-y-2" id="user-summary-content">
                    <div className="text-xs text-[#555555] font-semibold tracking-wider uppercase border-b border-[#fafafa] pb-2" id="user-summary-label">
                      ✍️ あなたの要約
                    </div>
                    <p className="text-sm text-[#2d2d2d] leading-relaxed whitespace-pre-wrap" id="user-summary-text">
                      {userSummary || "（入力されていません）"}
                    </p>
                  </div>
                  <div className="text-xs text-[#888888] border-t border-[#fcfcfc] pt-2" id="user-summary-length">
                    文字数: {userSummary.length} 文字
                  </div>
                </div>

                {/* 模範解答（開発者が指定可能） */}
                <div className="bg-white border border-[#eaeaea] rounded-lg p-6 flex flex-col justify-between space-y-4 shadow-xs" id="model-answer-card">
                  <div className="space-y-2" id="model-answer-content">
                    <div className="text-xs text-[#555555] font-semibold tracking-wider uppercase border-b border-[#fafafa] pb-2" id="model-answer-label">
                      💡 開発者による解答（模範解答）
                    </div>
                    <p className="text-sm text-[#2d2d2d] leading-relaxed whitespace-pre-wrap font-serif" id="model-answer-text">
                      {selectedStory.answer}
                    </p>
                  </div>
                  <div className="text-xs text-[#888888] border-t border-[#fcfcfc] pt-2" id="model-answer-length">
                    文字数: {selectedStory.answer.length} 文字
                  </div>
                </div>
              </div>

              {/* ナビゲーション */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4" id="answer-footer-nav">
                <button
                  onClick={handleBackToList}
                  className="w-full sm:w-auto text-xs tracking-wider border border-[#eaeaea] hover:border-[#1a1a1a] hover:bg-[#fafafa] py-3 px-8 rounded-md transition-colors cursor-pointer bg-white"
                  id="return-list-btn"
                >
                  トレーニング一覧へ戻る
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
