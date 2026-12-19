import './act1.css'

/** 책상 앞 산타. 숨 쉬고 깜빡이며 받아 적고, talk 이 바뀔 때마다 잠깐 말한다 */
export default function Interviewer({ talk }: { talk: string }) {
  const part = (name: string) => `/pixel/char/santa-interviewer${name}.webp`
  return (
    <div className="iv-santa" role="img" aria-label="지원서를 들고 있는 산타 면접관">
      <img src={part('')} alt="" draggable={false} />
      <img className="iv-eyes" src={part('-eyes')} alt="" draggable={false} />
      <img key={talk} className="iv-mouth" src={part('-mouth')} alt="" draggable={false} />
      <img className="iv-hand" src={part('-hand')} alt="" draggable={false} />
    </div>
  )
}
