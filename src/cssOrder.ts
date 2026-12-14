// The order in which the stylesheets are loaded decides which rule wins when two have the same strength.
// This order is the one the approved design was built and reviewed with. It is written down here (and imported first in main.tsx)
// so that moving code around, or loading parts of the app on demand, can never change it.
import './games/games.css'
import './games/surround.css'
import './pages/account.css'
import './design/tokens.css'
import './design/components.css'
import './design/gaming.css'
import './features/features.css'
import './pages/pages.css'
import './shell/shell.css'
import './pages/market.css'
// styles.css is imported last, in main.tsx.
