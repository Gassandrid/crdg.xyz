import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore
import script from "./scripts/game.inline"

/** Renders nothing; it carries the script behind the contents track and the jerry can. */
export default (() => {
  const GameScripts: QuartzComponent = () => null
  GameScripts.afterDOMLoaded = script
  return GameScripts
}) satisfies QuartzComponentConstructor
