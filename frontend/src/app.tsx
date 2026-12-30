import ReactDOM from 'react-dom/client'
import { Router } from './router'
import "@/style/app.css"
import { Root } from './component/main'

ReactDOM.createRoot(document.getElementById('root')!).render(
    <Root>
        <Router />
    </Root>
)


/**
 * push this in React -> declare namespace React
 * interface HTMLAttributes<T> extends DOMAttributes<T> {
 *   data?: string;
 *   value?: string;
 * }
*/
