'use client';

import React, { useState, useEffect, useCallback } from 'react';

type Player = 'X' | 'O' | null;

export default function TicTacToe() {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isHumanTurn, setIsHumanTurn] = useState(true);
  const [winner, setWinner] = useState<Player | 'Draw'>(null);

  const checkWinner = useCallback((squares: Player[]): Player | 'Draw' | null => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    if (squares.every((square) => square !== null)) {
      return 'Draw';
    }
    return null;
  }, []);

  const minimax = useCallback(function minimax(squares: Player[], depth: number, isMaximizing: boolean): number {
    const result = checkWinner(squares);
    if (result === 'O') return 10 - depth;
    if (result === 'X') return depth - 10;
    if (result === 'Draw') return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'O';
          const score = minimax(squares, depth + 1, false);
          squares[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'X';
          const score = minimax(squares, depth + 1, true);
          squares[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }, [checkWinner]);

  const makeMachineMove = useCallback(() => {
    let bestScore = -Infinity;
    let move = -1;
    const squares = [...board];

    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = 'O';
        const score = minimax(squares, 0, false);
        squares[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }

    if (move !== -1) {
      const newBoard = [...board];
      newBoard[move] = 'O';
      setBoard(newBoard);
      const gameResult = checkWinner(newBoard);
      if (gameResult) {
        setWinner(gameResult);
      } else {
        setIsHumanTurn(true);
      }
    }
  }, [board, minimax, checkWinner]);

  useEffect(() => {
    if (!isHumanTurn && !winner) {
      const timer = setTimeout(() => {
        makeMachineMove();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isHumanTurn, winner, makeMachineMove]);

  const handleClick = (index: number) => {
    if (board[index] || winner || !isHumanTurn) return;

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);

    const gameResult = checkWinner(newBoard);
    if (gameResult) {
      setWinner(gameResult);
    } else {
      setIsHumanTurn(false);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsHumanTurn(true);
    setWinner(null);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-4xl font-bold text-zinc-900 dark:text-zinc-50">Tic Tac Toe</h1>
        <p className="text-zinc-600 dark:text-zinc-400">Human (X) vs Machine (O)</p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-2">
        {board.map((square, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            disabled={!!square || !!winner || !isHumanTurn}
            className={`flex h-24 w-24 items-center justify-center rounded-lg border-2 text-4xl font-bold transition-all
              ${!square && !winner && isHumanTurn ? 'hover:bg-zinc-100 dark:hover:bg-zinc-800' : ''}
              ${square === 'X' ? 'border-blue-500 text-blue-500' : ''}
              ${square === 'O' ? 'border-red-500 text-red-500' : ''}
              ${!square ? 'border-zinc-200 dark:border-zinc-800' : ''}
              bg-white shadow-sm dark:bg-zinc-900`}
          >
            {square}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-4">
        {winner ? (
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {winner === 'Draw' ? "It's a Draw!" : `${winner === 'X' ? 'Human' : 'Machine'} Wins!`}
            </h2>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className={`h-3 w-3 rounded-full ${isHumanTurn ? 'bg-blue-500 animate-pulse' : 'bg-red-500 animate-pulse'}`} />
            <span className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
              {isHumanTurn ? "Human's Turn" : "Machine's Thinking..."}
            </span>
          </div>
        )}

        <button
          onClick={resetGame}
          className="mt-4 rounded-full bg-zinc-900 px-8 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Reset Game
        </button>
      </div>
    </div>
  );
}
