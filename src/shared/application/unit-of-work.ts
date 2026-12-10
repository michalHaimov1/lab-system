/**
 * Runs work inside a single database transaction.
 * `TRepositories` is the set of repositories bound to that transaction;
 * if `work` throws, every change made through them is rolled back.
 */
export interface UnitOfWork<TRepositories> {
  run<T>(work: (repositories: TRepositories) => Promise<T>): Promise<T>;
}
