import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import SoftBackdrop from './components/SoftBackdrop';
import Footer from './components/Footer';
import LenisScroll from './components/lenis';
import { Route, Routes } from 'react-router-dom';
import { useUser, useSession } from '@clerk/react';
import MyGenerations from './pages/MyGenerations';
import Result from './pages/Result';
import Subscription from './pages/Subscription';
import Community from './pages/Community';
import Loading from './pages/Loading';
import Generate from './pages/Generate';
import ImageCreate from './pages/ImageCreate';
import ErrorBoundary from './components/ErrorBoundary';

const API = import.meta.env.VITE_API_URL || '/api';

function App() {
	const { isSignedIn } = useUser();
	const { session } = useSession();

	useEffect(() => {
		if (!isSignedIn || !session) return;
		const syncUser = async () => {
			try {
				const token = await session.getToken();
				const res = await fetch(`${API}/me`, {
					headers: { Authorization: `Bearer ${token}` },
				});
				await res.json();
			} catch (err) {
				console.error('[syncUser]', err);
			}
		};
		syncUser();
	}, [isSignedIn, session]);

	return (
		<ErrorBoundary>
			<SoftBackdrop />
			<LenisScroll />
			<Navbar />
			<Routes>	
			<Route path="/" element={<Home />}/>
			<Route path="/generate" element={<Generate />}/>
			<Route path="/image-create" element={<ImageCreate />}/>
			<Route path="/community" element={<Community />}/>
			<Route path="/subscription" element={<Subscription />}/>
			<Route path="/result" element={<Result />}/>
			<Route path="/loading" element={<Loading />}/>
			<Route path="/my-generations" element={<MyGenerations />}/>

			</Routes>
			
			
			<Footer />
		</ErrorBoundary>
	);
}
export default App;