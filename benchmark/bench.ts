import { Bench } from 'tinybench'

import { MemeGenerator } from '../index.js'

// The full meme_generator bridge is only compiled on Windows x64 and macOS.
if (process.platform !== 'win32' && process.platform !== 'darwin') {
  console.log('Benchmark skipped: MemeGenerator is not available on this platform.')
} else {
  const meme = new MemeGenerator()

  const b = new Bench()

  // getResourceStatus touches the DB + template metadata without rendering,
  // giving a cheap signal of native-call overhead per invocation.
  b.add('MemeGenerator#memeHome', () => {
    meme.memeHome()
  })

  b.add('MemeGenerator#getMemeKeys', () => {
    meme.getMemeKeys(true)
  })

  await b.run()

  console.table(b.table())
}
