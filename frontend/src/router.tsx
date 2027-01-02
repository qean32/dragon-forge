import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
import * as page from '@/pages';
import { ProtectedRouteAuth } from '@/pages/protected-route';
import { Sidebar } from './component/widget/sidebar';

const Scenarios = lazy(() => import('@/pages/panel/scenarios'));
const Scenario = lazy(() =>
    import('@/pages/scenario').then((m) => ({ default: m.Scenario })),
);
const Dialogues = lazy(() => import('@/pages/panel/dialogues'));
const Dialogue = lazy(() => import('@/pages/graph/dialogue'));
const CardGraph = lazy(() => import('@/pages/graph/card-graph'));

const CardPage = () => {
    const { id } = useParams();
    return <page.Card key={id} />;
};

export const Router = () => (
    <BrowserRouter>
        <Sidebar />

        <Routes>
            <Route element={<page.Hub />} path="/" />
            <Route element={<page.About />} path="/about" />
            <Route element={<CardPage />} path="/card/:id" />

            <Route
                path="/card/:id/graph"
                element={
                    <Suspense
                        fallback={
                            <p role="status" className="ml-20">
                                Загружаем карту…
                            </p>
                        }
                    >
                        <CardGraph />
                    </Suspense>
                }
            />

            <Route
                path="/dialogues"
                element={
                    <ProtectedRouteAuth>
                        <Suspense
                            fallback={
                                <p role="status" className="ml-20">
                                    Загружаем диалоги…
                                </p>
                            }
                        >
                            <Dialogues />
                        </Suspense>
                    </ProtectedRouteAuth>
                }
            />
            <Route
                path="/dialogues/:id"
                element={
                    <ProtectedRouteAuth>
                        <Suspense
                            fallback={
                                <p role="status" className="ml-20">
                                    Загружаем диалог…
                                </p>
                            }
                        >
                            <Dialogue />
                        </Suspense>
                    </ProtectedRouteAuth>
                }
            />
            <Route
                path="/scenarios"
                element={
                    <ProtectedRouteAuth>
                        <Suspense
                            fallback={
                                <p role="status" className="ml-20">
                                    Загружаем сценарии…
                                </p>
                            }
                        >
                            <Scenarios />
                        </Suspense>
                    </ProtectedRouteAuth>
                }
            />
            <Route
                path="/scenarios/:id"
                element={
                    <ProtectedRouteAuth>
                        <Suspense
                            fallback={
                                <p role="status" className="ml-20">
                                    Загружаем сценарий…
                                </p>
                            }
                        >
                            <Scenario />
                        </Suspense>
                    </ProtectedRouteAuth>
                }
            />
            {/* list */}
            <Route element={<page.Community />} path="/community" />
            <Route element={<page.Catalog />} path="/catalog" />
            <Route element={<page.Categories />} path="/categories" />
            <Route element={<page.AttributePatterns />} path="/stats" />
            <Route element={<page.CompiledPatterns />} path="/complited" />
            <Route element={<page.Tags />} path="/tags" />

            {/* redactor */}
            <Route
                element={
                    <ProtectedRouteAuth>
                        <page.RedactorCard />
                    </ProtectedRouteAuth>
                }
                path="/redactor-card/:category"
            />

            {/* profile */}
            <Route element={<page.Profile />} path="/profile/:id" />
            <Route element={<page.Auth />} path="/auth" />
            <Route element={<page.Auth initialMode="register" />} path="/register" />
            <Route element={<page.ChangePassword />} path="/change-psw" />
            <Route element={<page.ResetPassword />} path="/reset-psw" />

            <Route element={<page.NotFound />} path="*" />
        </Routes>
    </BrowserRouter>
);
