// Rejects if `promise` has not settled within `ms`. For a save the screen
// waits on before it moves on (the next word, the next level): a request
// that hangs on a weak signal must not leave the learner stuck. The save
// itself is not cancelled; its result is just not waited for.
export function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

// How long a game waits for a word's save before it goes on without the
// result (the word then keeps the level it had for the rest of the round).
export const GAME_SAVE_TIMEOUT_MS = 6000;
