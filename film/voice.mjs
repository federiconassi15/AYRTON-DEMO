import {trace,seconds} from './timeline.mjs'
import {Voice} from '../site/sound.mjs'
import fs from 'node:fs'
const rate=48000, state=trace(),v=new Voice(rate),out=new Float32Array(seconds*rate)
for(let i=0;i<out.length;i++){
 if(!(i%200))v.target(state[i/200])
 out[i]=v.sample()
}
fs.writeFileSync(process.argv[2],out)

