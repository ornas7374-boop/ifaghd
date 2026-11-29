// Standalone entry: the same page and components as the Next.js app, mounted without Next.
import { createRoot } from 'react-dom/client';
import '../app/globals.css';
import Page from '../app/page.jsx';

document.documentElement.dataset.models = ''; // no .glb models in the standalone build
createRoot(document.getElementById('root')).render(<Page />);
