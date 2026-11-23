
import { useEffect, useMemo, useState } from 'react';
import {
    BarChart3,
    MessageCircle,
    TrendingUp,
} from 'lucide-react';

import Sidebar from '../components/Sidebar.jsx';
import Header from '../components/Header.jsx';
import StatCards from '../components/StatCards.jsx';
import Card from '../components/Card.jsx';
import { RatingBars } from '../components/Charts.jsx';
import { Reviews } from '../components/Panels.jsx';

import { useAuth } from '../context/AuthContext.jsx';
import { dashboardApi } from '../utils/api.js';

function formatDate(value) {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('fa-IR', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(date);
}

export default function Dashboard() {
    const { user, token, authLoading } = useAuth();

    const [overview, setOverview] = useState(null);
    const [ratings, setRatings] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        if (authLoading) return;

        if (!token) {
            setLoading(false);
            setError('برای مشاهده داشبورد ابتدا وارد حساب کاربری شوید.');
            return;
        }

        let cancelled = false;

        async function loadDashboard() {
            setLoading(true);
            setError('');

            try {
                const [overviewResult, ratingsResult, feedbacksResult] =
                    await Promise.all([
                        dashboardApi.getOverview(token),
                        dashboardApi.getRatings(token),
                        dashboardApi.getFeedbacks(token, 1, 10),
                    ]);

                if (cancelled) return;

                setOverview(overviewResult);
                setRatings(ratingsResult ?? []);
                setFeedbacks(feedbacksResult?.items ?? []);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || 'دریافت اطلاعات داشبورد با خطا مواجه شد.'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            cancelled = true;
        };
    }, [token, authLoading, reloadKey]);

    const userName = useMemo(() => {
        if (!user) return 'کاربر';

        return `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim()
            || 'کاربر';
    }, [user]);

    const headerUser = {
        name: userName,
        role: 'ناخن‌کار حرفه‌ای',
        avatar: '',
        notifications: 0,
    };

    const stats = useMemo(() => {
        if (!overview) return [];

        return [
            {
                id: 'approved',
                label: 'بازخوردهای تأییدشده',
                value: overview.approvedFeedbacks,
                suffix: '',
                tone: 'orange',
                icon: 'heart',
            },
            {
                id: 'pending',
                label: 'بازخوردهای در انتظار',
                value: overview.pendingFeedbacks,
                suffix: '',
                tone: 'green',
                icon: 'check',
            },
            {
                id: 'count',
                label: 'تعداد کل نظرات',
                value: overview.totalFeedbacks,
                suffix: '',
                tone: 'purple',
                icon: 'chat',
            },
            {
                id: 'avg',
                label: 'میانگین امتیاز شما',
                value: Number(overview.averageRating).toFixed(2),
                suffix: ' از ۵',
                tone: 'pink',
                icon: 'star',
            },
        ];
    }, [overview]);

    const ratingDistribution = useMemo(() => {
        const total = ratings.reduce(
            (sum, item) => sum + item.count,
            0
        );

        return [1, 2, 3, 4, 5].map((stars) => {
            const item = ratings.find(
                (rating) => rating.rating === stars
            );

            const count = item?.count ?? 0;

            return {
                stars,
                percent: total > 0
                    ? Math.round((count / total) * 100)
                    : 0,
            };
        });
    }, [ratings]);

    const reviewItems = useMemo(() => {
        return feedbacks.map((item) => ({
            id: item.id,
            rating: item.rating,
            text: item.comment?.trim() || 'این بازخورد متن ندارد.',
            emoji: '',
            time: formatDate(item.createdAt),
        }));
    }, [feedbacks]);

    return (
        <div className="layout">
            <Sidebar />

            <main className="main">
                <Header user={headerUser} />

                {loading ? (
                    <p role="status">
                        در حال دریافت اطلاعات داشبورد...
                    </p>
                ) : error ? (
                    <div role="alert">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => setReloadKey((key) => key + 1)}
                        >
                            تلاش مجدد
                        </button>
                    </div>
                ) : overview ? (
                    <>
                        <StatCards stats={stats} />

                        <p>
                            درصد بازخوردهای مثبت:
                            {' '}
                            {overview.positiveFeedbackPercentage}٪
                        </p>

                        <div className="row row-charts">
                            <Card
                                title="توزیع امتیازها"
                                icon={
                                    <BarChart3 size={18} color="#b0489a" />
                                }
                            >
                                <RatingBars data={ratingDistribution} />
                            </Card>
                        </div>

                        <div className="row row-bottom">
                            <Card
                                title="آخرین نظرات مشتریان"
                                icon={
                                    <MessageCircle size={20} color="#8a5ac8" />
                                }
                                className="card-reviews"
                            >
                                {reviewItems.length > 0 ? (
                                    <Reviews items={reviewItems} />
                                ) : (
                                    <p>هنوز بازخوردی برای نمایش ثبت نشده است.</p>
                                )}
                            </Card>
                        </div>
                    </>
                ) : null}
            </main>
        </div>
    );
}
