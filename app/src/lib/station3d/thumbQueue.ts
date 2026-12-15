/** Slice 77 (D1) — one job at a time, in request order; finished images are cached per id; `release` when the queue runs dry. */
export type ThumbCallback = (url: string | null) => void

export function createThumbQueue(render: (id: string) => Promise<string | null>, release: () => void, yieldNext: () => Promise<void> = () => new Promise((r) => setTimeout(r, 0))) {
  const cache = new Map<string, string>()
  const queue: { id: string; cbs: Set<ThumbCallback> }[] = []
  let current: { id: string; cbs: Set<ThumbCallback> } | null = null
  let running = false

  async function pump() {
    running = true
    while (queue.length) {
      current = queue.shift()!
      let url: string | null = null
      try {
        url = await render(current.id)
      } catch {
        url = null
      }
      if (url) cache.set(current.id, url)
      const job = current
      current = null
      for (const cb of job.cbs) cb(url)
      await yieldNext()
    }
    running = false
    release()
  }

  return {
    cache,
    /** Ask for one thumbnail; the returned function cancels a job that has not started. */
    request(id: string, cb: ThumbCallback): () => void {
      const hit = cache.get(id)
      if (hit) {
        cb(hit)
        return () => {}
      }
      let job = current?.id === id ? current : queue.find((j) => j.id === id)
      if (!job) {
        job = { id, cbs: new Set() }
        queue.push(job)
        if (!running) void pump()
      }
      job.cbs.add(cb)
      const mine = job
      return () => {
        mine.cbs.delete(cb)
        const i = queue.indexOf(mine)
        if (!mine.cbs.size && i >= 0) queue.splice(i, 1)
      }
    },
  }
}
