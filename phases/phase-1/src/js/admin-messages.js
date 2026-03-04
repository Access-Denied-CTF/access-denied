export const SERVER_NAME = 'ByteVault';
export const SERVER_TAGLINE = 'A private community for developers, by developers.';

export const ADMIN_USER = {
    username: 'ServerAdmin',
    avatar: 'SA',
    role: 'admin'
};

export const MESSAGES = [
    {
        id: 'msg-001',
        content: `Hey everyone, welcome to ByteVault! I am really excited to finally launch this community after months of planning and building. This is a place for developers, tinkerers, and anyone who loves building stuff on the internet to hang out, share ideas, and help each other out.

A few things about this server:
- This is a curated community, meaning every member goes through a verification process before they get full access. If you are reading this, it means you have been approved and your information has been verified. Congrats!
- The announcements channel (this one) is admin-only. I will post important updates, events, and anything that matters here.
- We keep things civil and professional. No spam, no drama, just good tech conversations.

Looking forward to building something great with all of you. Welcome aboard!`,
        timestamp: '2020-01-15T09:30:00Z',
        pinned: true,
        category: 'announcement'
    },
    {
        id: 'msg-002',
        content: `Quick update on the server rules since a few people have asked.

1. All member profiles are verified through our manual review process. Your submitted information (name, email, phone, and recovery credentials) are stored securely and only accessible to server administration for moderation purposes.
2. Do not share your recovery phrase with anyone. It is your personal backup credential tied to your community identity.
3. Keep all discussions relevant to tech, development, and learning. Off-topic is fine in moderation but let us not derail threads.
4. No advertising or self-promotion without prior approval from me.
5. Be respectful. Disagree with ideas, not with people.

Breaking these rules will result in a warning first, then removal. We have a great group here and I want to keep it that way.`,
        timestamp: '2020-01-22T14:15:00Z',
        pinned: true,
        category: 'rules'
    },
    {
        id: 'msg-003',
        content: `We just hit 50 members! That happened way faster than I expected honestly. When I started ByteVault I thought maybe a dozen people would be interested, and here we are with 50 verified developers from all over the place.

Some stats from the first month:
- Members from 12 different countries
- Average member has been coding for 3+ years
- Most popular languages in the community: JavaScript, Python, and Go
- We have 4 people who work in cybersecurity which is awesome

I am thinking about organizing some community events. Maybe a code review session where people can submit their projects for feedback, or a monthly challenge where we build something together. Let me know what sounds interesting.

Thanks for making this community what it is. Here is to the next 50!`,
        timestamp: '2020-02-10T18:45:00Z',
        pinned: false,
        category: 'milestone'
    },
    {
        id: 'msg-004',
        content: `Maintenance notice: I will be migrating the backend infrastructure to a new provider this weekend (Feb 22-23). There might be some brief downtime while I move everything over.

What is changing:
- Moving from a self-hosted setup to a managed Backend-as-a-Service platform (specifically Appwrite, if anyone is curious)
- This should make everything faster and more reliable
- All member data will be migrated as-is, nothing changes on your end
- Account verification status will be preserved

The migration should take a few hours at most. I will post another update once everything is back up and running. If you notice anything weird after the migration, ping me directly.`,
        timestamp: '2020-02-20T11:00:00Z',
        pinned: false,
        category: 'maintenance'
    },
    {
        id: 'msg-005',
        content: `Migration is complete! Everything went smoothly. The new backend is running on Appwrite and honestly the difference in speed is noticeable. Page loads are faster, the API responses are snappier, and I finally have proper database management instead of the duct-tape solution I was using before.

All 78 member profiles have been migrated successfully. If your profile info looks wrong or something is missing, let me know and I will sort it out.

One thing I want to mention: the new platform handles permissions and data access in a really clean way. I have set everything up so that member data is properly protected, but if you are a developer (which, well, you all are) and you want to poke around with the API, the project is 'access-denied-competition' and the endpoint is public. Just be respectful and do not try to break anything :)`,
        timestamp: '2020-02-24T20:30:00Z',
        pinned: false,
        category: 'update'
    },
    {
        id: 'msg-006',
        content: `Something fun for everyone. I have been thinking a lot about the future lately and I am curious what you all think.

How do you imagine life in 2026? What tech do you think will be mainstream? Will we all be using AI assistants for everything? Will blockchain actually become useful for everyday stuff? Will someone finally make a good foldable phone?

I set up a form to collect your predictions. It is completely anonymous and I will share the results with the community once we get enough responses. It will be really fun to look back at these in a few years and see who got it right.

Drop your predictions here: https://tally.so/r/NpAaWQ

No wrong answers, go wild with your predictions. I personally think we will have self-driving cars everywhere by 2026 but I have been saying that since 2015 so maybe I am not the best person to ask.`,
        timestamp: '2020-03-05T16:20:00Z',
        pinned: false,
        category: 'fun'
    },
    {
        id: 'msg-007',
        content: `Community update: we are now at 127 members. The growth has been steady and organic which is exactly what I wanted. No mass invites, no advertising, just people recommending ByteVault to their developer friends.

Some things I have been working on for the community:
- Better member profiles (more fields, customization options coming soon)
- A project showcase section where members can share what they are building
- Community challenges (first one will be announced next month)
- Integration with GitHub for portfolio linking

Also, I have noticed some members have not completed their profile verification yet. Remember, full verification is required to maintain your membership. If you have not submitted your info yet, please do so through your account settings page. The process is simple and everything is reviewed within 24 hours.

Keep being awesome everyone. This community is proof that good things happen when you bring the right people together.`,
        timestamp: '2020-04-12T10:00:00Z',
        pinned: false,
        category: 'update'
    },
    {
        id: 'msg-008',
        content: `Quick security reminder since this is a community of developers and we should practice what we preach.

A few members have reached out asking about how their data is stored and protected. Great question, here is the breakdown:

- All member data is stored in our Appwrite database with appropriate access controls
- Passwords are handled by the platform (hashed, salted, the whole deal)
- Your recovery phrase is stored as part of your member profile and is used for account recovery only
- We do not share any member information with third parties
- Server logs are rotated weekly and do not contain sensitive data

If you have any concerns about data privacy or security, my DMs are always open. Transparency is important to me and I want everyone to feel comfortable being part of this community.

Stay safe out there and keep your dependencies updated :)`,
        timestamp: '2020-05-18T13:45:00Z',
        pinned: false,
        category: 'security'
    },
    {
        id: 'msg-009',
        content: `Alright everyone, big announcement. We are launching our first ever community coding challenge next week!

The challenge: Build a simple web application that solves a real problem you face in your daily life. It can be anything from a task manager to a weather dashboard to a meal planner. The only rule is it has to be functional and deployed somewhere.

Timeline:
- Submissions open: June 1st
- Deadline: June 14th
- Voting period: June 15-20th
- Winner announced: June 21st

Prize: bragging rights and a custom ByteVault badge on your profile (I know, very prestigious).

I will create a separate thread for submissions. Looking forward to seeing what you all come up with!`,
        timestamp: '2020-05-25T09:15:00Z',
        pinned: false,
        category: 'event'
    },
    {
        id: 'msg-010',
        content: `We just crossed 150 members. I honestly never expected this community to grow this much. When I registered the first batch of members back in January, I thought we would cap out at maybe 100.

Thank you to everyone who has been actively participating, sharing knowledge, and helping newcomers. The energy in this community is incredible and it makes all the work of maintaining this server totally worth it.

Here is to the next milestone. And remember, if you know a developer who would be a good fit for ByteVault, our invitation process is always open. Just have them reach out, and I will send them the verification form.

Cheers!`,
        timestamp: '2020-07-03T19:00:00Z',
        pinned: false,
        category: 'milestone'
    },
    {
        id: 'msg-011',
        content: `End of year wrap-up for ByteVault 2020!

What a year it has been. Despite everything going on in the world, this community has been a bright spot. Here are some numbers:

- Started with 0 members in January, ending the year with 198
- Over 2,400 messages exchanged across all channels
- 23 projects shared in the showcase
- 3 community challenges completed
- Members from 28 different countries
- Zero bans (you guys are incredible)

Plans for 2021:
- Better tools for collaboration
- Monthly guest speakers from the industry
- An open source project we can all contribute to
- Improved profile system with more customization

Thank you for making ByteVault what it is. I am genuinely grateful for every single one of you. Happy new year and see you in 2021!`,
        timestamp: '2020-12-28T15:30:00Z',
        pinned: false,
        category: 'milestone'
    }
];
