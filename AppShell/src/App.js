import React, { useState, useCallback, useEffect, lazy } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { getInstance } from '@module-federation/runtime-tools';
import emitter from './services/eventEmitter';

const System = ({ request, mfInstance }) => {
	const navigate = useNavigate();

	if (!request) {
		return <h2>No system spefified</h2>;
	}

	if (!mfInstance) {
		return <h2>Module Federation instance not initialized</h2>;
	}

	const MFE = lazy(() => {
			const mf = mfInstance.loadRemote(request)
			.then((module) => {
				if(!module) {
					throw new Error(`Module ${request} not found`);
				}

				return {
					default: module.default || module
				}
			})
			.catch((error) => {
				console.error("Failed to load remote module", error);
				throw error;
			})

			return mf;
		}
	)

	return (
		<React.Suspense fallback={<div>Loading MFE...</div>}>
			<MFE 
				emitter={emitter}
				onNavigate={(path) => navigate(path)}
			/>
		</React.Suspense>
	)
}

const generateRoutesForMFE = (name, exposed, route, routes) => {
  const routeConfigs = [];

  // Add nested routes FIRST (more specific routes)
  if (routes && Array.isArray(routes)) {
    routes.forEach((nestedRoute) => {
      routeConfigs.push({
        path: nestedRoute,
        request: `${name}/${exposed}`,
      });
    });
  }

  // Then add the main route (more general route)
  routeConfigs.push({
    path: route,
    request: `${name}/${exposed}`,
  });

  return routeConfigs;
};

export default function App(){
	const [routes, setRoutes] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isInitialized, setIsInitialized] = useState(false);
	const [mfInstance, setMfInstance] = useState(null);

	const initializedMFEs = useCallback(async () => {
		if (isInitialized) return;

		try{
			const instance = getInstance();
			setMfInstance(instance);

			const response = await fetch("http://localhost:8080/frontend-discovery.json");
			const data = await response.json();

			const remotes = [];
			const routeConfigs = [];

			for (const [_,configs] of Object.entries(data.microFrontEnds)){
				const config = configs[0];
				const { name, alias, exposed, route, routes } = config.extras;

				//Register the remote MFE
				remotes.push({
					name,
					alias,
					entry: config.url
				});

				// Generate route configurations
				const mfeRoutes = generateRoutesForMFE(name, exposed, route, routes);
				routeConfigs.push(...mfeRoutes);
			}

			await instance.registerRemotes(remotes);

			setRoutes(routeConfigs)
			setIsInitialized(true)
			setIsLoading(false);
		} catch (error) {
			console.error("Failed to initialize MFE", error)
		}
	});

	useEffect(() => {
		initializedMFEs();
	}, [initializedMFEs]);

	return (
		<BrowserRouter >
			<div>
				{isLoading ? 
					<h1>Loading Micro Frontends...</h1> :
					<Routes>
					{
						routes.map((route, index) => (
							<Route 
								key={index}
								path={route.path}
								element={<System request={route.request} mfInstance={mfInstance} />}
							/>
						))
					}
					<Route
						path="*"
						element={
						<div style={{ textAlign: "center", padding: "2rem" }}>
							<h2>Page not found</h2>
							<p>Current path: {window.location.pathname}</p>
							<p>
							Available routes: {routes.map((r) => r.path).join(", ")}
							</p>
						</div>
						}
					/>
				</Routes>
				}
			</div>
		</BrowserRouter>
	)
}