import { lazy, Suspense } from 'react';

const TicTacToeGame = lazy(() =>
  import('./TicTacToeGame').then((m) => ({ default: m.TicTacToeGame }))
);
const Game2048 = lazy(() => import('./Game2048').then((m) => ({ default: m.Game2048 })));
const SnakeGame = lazy(() => import('./SnakeGame').then((m) => ({ default: m.SnakeGame })));
const MinesweeperGame = lazy(() =>
  import('./MinesweeperGame').then((m) => ({ default: m.MinesweeperGame }))
);
const SudokuGame = lazy(() => import('./SudokuGame').then((m) => ({ default: m.SudokuGame })));
const ConnectFourGame = lazy(() =>
  import('./ConnectFourGame').then((m) => ({ default: m.ConnectFourGame }))
);
const MemoryMatchGame = lazy(() =>
  import('./MemoryMatchGame').then((m) => ({ default: m.MemoryMatchGame }))
);
const RpsGame = lazy(() => import('./RpsGame').then((m) => ({ default: m.RpsGame })));
const ReactionTimeGame = lazy(() =>
  import('./ReactionTimeGame').then((m) => ({ default: m.ReactionTimeGame }))
);
const NumberGuessGame = lazy(() =>
  import('./NumberGuessGame').then((m) => ({ default: m.NumberGuessGame }))
);
const CheckersGame = lazy(() =>
  import('./CheckersGame').then((m) => ({ default: m.CheckersGame }))
);
const WordSearchGame = lazy(() =>
  import('./WordSearchGame').then((m) => ({ default: m.WordSearchGame }))
);
const SolitaireGame = lazy(() =>
  import('./SolitaireGame').then((m) => ({ default: m.SolitaireGame }))
);
const MahjongSolitaireGame = lazy(() =>
  import('./MahjongSolitaireGame').then((m) => ({ default: m.MahjongSolitaireGame }))
);
const ChessGame = lazy(() =>
  import('./ChessGame').then((m) => ({ default: m.ChessGame }))
);

interface GameRendererProps {
  gameId: string;
  onBestScore: () => void;
}

export function GameRenderer({ gameId, onBestScore }: GameRendererProps) {
  const renderGame = () => {
    switch (gameId) {
      case 'tic-tac-toe':
        return <TicTacToeGame onBestScore={onBestScore} />;
      case '2048':
        return <Game2048 onBestScore={onBestScore} />;
      case 'snake':
        return <SnakeGame onBestScore={onBestScore} />;
      case 'minesweeper':
        return <MinesweeperGame onBestScore={onBestScore} />;
      case 'sudoku':
        return <SudokuGame onBestScore={onBestScore} />;
      case 'connect-four':
        return <ConnectFourGame onBestScore={onBestScore} />;
      case 'memory-match':
        return <MemoryMatchGame onBestScore={onBestScore} />;
      case 'rock-paper-scissors':
        return <RpsGame onBestScore={onBestScore} />;
      case 'reaction-time':
        return <ReactionTimeGame onBestScore={onBestScore} />;
      case 'number-guessing':
        return <NumberGuessGame onBestScore={onBestScore} />;
      case 'checkers':
        return <CheckersGame onBestScore={onBestScore} />;
      case 'word-search':
        return <WordSearchGame onBestScore={onBestScore} />;
      case 'solitaire':
        return <SolitaireGame onBestScore={onBestScore} />;
      case 'mahjong-solitaire':
        return <MahjongSolitaireGame onBestScore={onBestScore} />;
      case 'chess':
        return <ChessGame onBestScore={onBestScore} />;
      default:
        return null;
    }
  };

  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-slate-500">Loading game…</div>
      }
    >
      {renderGame()}
    </Suspense>
  );
}
