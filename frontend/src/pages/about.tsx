import {
    MainBanner,
    Carousel,
    WhyItMatters,
    ForAuthors,
    ForMasters,
    HowItWorks,
    Categories,
    LargeLogo,
    FeaturedAuthors,
} from '@/component/widget/page/main';

export const About = () => (
    <main className="workspace">
        <MainBanner />
        <Carousel />
        <WhyItMatters />
        <ForAuthors />
        <ForMasters />
        <HowItWorks />
        <Categories />
        <LargeLogo />
        <FeaturedAuthors />
    </main>
);
