export const homeContent = {
    welcome: {
        line1: "Welcome to my React Playground",
        line2: "A lot of what I'm doing here is to trial different React components and libraries. The page is a work in progress and will be updated regularly.",
        line3: "Use the navigation bar to explore the different sections — Playground covers the React experiments, and Projects links through to a collection of personal builds.",
        line4: "The pages touch on UI design, state management, API integration, data visualisation, and a few different charting libraries along the way."
    },
    playground: {
        line1: "Playground",
        line2: "A set of experiments using real APIs and data, each exploring different aspects of React and the wider frontend ecosystem.",
        items: [
            "Films — a searchable, paginated film list built with Material UI, with a details dialog and cover images.",
            "NFL — a search interface for NFL data, exploring MUI components and live API integration.",
            "Rick and Morty — episode and character data pulled from the Rick and Morty REST API, visualised across several MUI X Charts: character counts per episode, season breakdowns, top episodes, unique vs new characters per season, and a full character episode appearance matrix.",
            "Elexon BMRS — full-day balancing market data from the Elexon API, fetching all 48 settlement periods in parallel and charting bid/offer prices, market activity, active unit counts, and the most-dispatched BM units across the day."
        ]
    },
    projects: {
        line1: "Projects",
        line2: "A set of projects I've been dabbling with in Github to demonstrate or try out various things.",
        line3: "My Github is generally a bit of a braindump rather than a set of professional working repos. The projects represent how I might use various tools or frameworks, including Kafka, React Native, React, Spring Boot observability, LLMs, Pact Brokers, Docker containers, AWS services, Terraform etc.",
    },    
    ai: {
        line1: "AI",
        line2: "It's worth noting that everything here contains varying degrees of AI input. A lot of the Spring Boot projects contained no AI, I've used AI sporadically in this React project to form a base and then have built on top of it myself. The React Native app is almost entirely Claude Code guided.",
        line3: "Typically, I've used Claude Code when creating the codebase, and have used ChatGPT as a learning guide. I have also made use of tools like Anthropic API and Voyage AI as supplementary functionality for my applications.",
        line4: "I mostly aim to use AI to accelerate work I just want to get done, but try to avoid using it where I'm trying to learn a new area. It's a great tool to help things go faster, but practical knowledge and application of good working code is still required to make sure the right reviews and guard rails are in place for its use."
    },        
};
