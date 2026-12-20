type ElevationProject = {
  name: string
  length: number
  width: number
  height: number
  wall: number
  sideDoorX?: number
  sideDoorWidth?: number
  sideDoorHeight?: number
  windowX?: number
  windowWidth?: number
  windowHeight?: number
  modules: Array<{
    id: string
    name: string
    x: number
    z: number
    w: number
    d: number
    h: number
    elevation?: number
    rotation: number
  }>
}

const escapeSvg = (value: string) => value.replace(/[<>&"']/g, char => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
}[char] || char))

/** Side elevation is a dimensioned concept drawing, not a fabrication drawing. */
export function exportElevationSvg(project: ElevationProject): string {
  const width = 1200, height = 850
  const scale = Math.min(850 / (project.length * 1000), 440 / (project.height * 1000))
  const bodyW = project.length * 1000 * scale
  const bodyH = project.height * 1000 * scale
  const left = (width - bodyW) / 2
  const top = 360 - bodyH / 2
  const floorY = top + bodyH
  const xAt = (x: number) => left + (x + project.length / 2) * 1000 * scale
  const yAt = (y: number) => floorY - y * 1000 * scale
  const fmt = (value: number) => Math.round(value * 1000).toLocaleString('en-US')
  const modules = project.modules.map((item, index) => {
    const projectedWidth = Math.abs(Math.cos(item.rotation)) * item.w + Math.abs(Math.sin(item.rotation)) * item.d
    const x = xAt(item.x - projectedWidth / 2)
    const y = yAt((item.elevation || 0) + item.h)
    const w = projectedWidth * 1000 * scale
    const h = item.h * 1000 * scale
    const fill = index % 2 ? '#dce4dc' : '#e8dfd2'
    const name = escapeSvg(item.name)
    return `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="#59665b" stroke-width="2"/>
      <text x="${x+w/2}" y="${y+Math.min(18,Math.max(10,h/2))}" text-anchor="middle" font-size="11" font-weight="600" fill="#303b33">${name}</text>
      <text x="${x+w/2}" y="${y+h/2+13}" text-anchor="middle" font-size="9" fill="#62675f">${fmt(item.h)} mm</text>
      <text x="${x+w/2}" y="${y+h+13}" text-anchor="middle" font-size="9" fill="#77796f">离地 ${fmt(item.elevation || 0)} mm</text>
    </g>`
  }).join('')
  const doorX = project.sideDoorX ?? .12
  const doorW = project.sideDoorWidth ?? .82
  const doorH = project.sideDoorHeight ?? 1.48
  const winX = project.windowX ?? -1.1
  const winW = project.windowWidth ?? .95
  const winH = project.windowHeight ?? .42
  const winBottom = Math.max(.2, project.height * .72 - winH / 2)
  const door = `<rect x="${xAt(doorX-doorW/2)}" y="${yAt(doorH)}" width="${doorW*1000*scale}" height="${doorH*1000*scale}" fill="#d8e3e5" fill-opacity=".38" stroke="#8b9b9b" stroke-width="2" stroke-dasharray="6 4"/>`
  const window = `<rect x="${xAt(winX-winW/2)}" y="${yAt(winBottom+winH)}" width="${winW*1000*scale}" height="${winH*1000*scale}" fill="#b8d0d5" fill-opacity=".62" stroke="#6d929b" stroke-width="2"/>`
  const dimY = floorY + 50
  const dimX = left + bodyW + 52
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850">
  <defs><marker id="eArrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="#667168"/></marker></defs>
  <rect width="1200" height="850" fill="#fbfaf7"/>
  <text x="70" y="66" font-size="14" letter-spacing="3" fill="#8b8c82">VANDESIGN 2.0 · SIDE ELEVATION</text>
  <text x="70" y="112" font-size="30" font-weight="700" fill="#303b33">${escapeSvg(project.name || '未命名房车方案')}</text>
  <text x="70" y="145" font-size="14" fill="#73776e">侧视立面 · 单位 mm · 设计参考图</text>
  <rect x="${left}" y="${top}" width="${bodyW}" height="${bodyH}" fill="#f3f0e8" stroke="#424c43" stroke-width="7"/>
  <line x1="${left}" y1="${floorY}" x2="${left+bodyW}" y2="${floorY}" stroke="#59665b" stroke-width="4"/>
  ${door}${window}${modules}
  <text x="${xAt(doorX)}" y="${yAt(doorH)-8}" text-anchor="middle" font-size="9" fill="#71868a">侧门参考</text>
  <text x="${xAt(winX)}" y="${yAt(winBottom+winH)-8}" text-anchor="middle" font-size="9" fill="#63838a">侧窗参考</text>
  <line x1="${left}" y1="${dimY}" x2="${left+bodyW}" y2="${dimY}" stroke="#667168" stroke-width="1.5" marker-start="url(#eArrow)" marker-end="url(#eArrow)"/>
  <text x="${left+bodyW/2}" y="${dimY-10}" text-anchor="middle" font-size="16" font-weight="700" fill="#424c43">${fmt(project.length)} mm</text>
  <line x1="${dimX}" y1="${top}" x2="${dimX}" y2="${floorY}" stroke="#667168" stroke-width="1.5" marker-start="url(#eArrow)" marker-end="url(#eArrow)"/>
  <text x="${dimX+18}" y="${top+bodyH/2}" font-size="16" font-weight="700" fill="#424c43" transform="rotate(90 ${dimX+18} ${top+bodyH/2})">${fmt(project.height)} mm</text>
  <text x="70" y="735" font-size="13" fill="#62675f">车厢宽度：${fmt(project.width)} mm　墙体厚度：${fmt(project.wall)} mm　组件数量：${project.modules.length}</text>
  <text x="70" y="765" font-size="11" fill="#9a6a46">注意：家具侧向投影按旋转后包围宽度估算；门窗位置为项目参数。此图不是正式施工放样图。</text>
  <text x="70" y="810" font-size="10" fill="#a2a197">Generated by VanDesign 2.0</text>
</svg>`
}
