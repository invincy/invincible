export function abortable(promise, signal) {
 if (!signal) return promise;
 signal.throwIfAborted();
 return new Promise((resolve, reject) => {
  const aborted = () => { cleanup(); reject(signal.reason || new DOMException('Cancelled', 'AbortError')); };
  const cleanup = () => signal.removeEventListener('abort', aborted);
  signal.addEventListener('abort', aborted, {once: true});
  promise.then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
 });
}
