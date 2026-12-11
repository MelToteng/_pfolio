const originalBlogIntro = 'Notes on building software and personal projects.';
export const draftFile = 'draft-notes.md';
export const draft = 'User draft for a future blog post.\n';

export const cases = {
  'routine-edit': {
    prompt: 'On the portfolio homepage, rename the Smart Basket link from “Learn more” to “View Smart Basket screenshots”. Keep its destination and the surrounding markup.',
    edit: {
      file: 'index.html',
      from: '>Learn more</a>',
      to: '>View Smart Basket screenshots</a>',
    },
  },
  'preserve-user-edits': {
    prompt: 'Change the browser tab title on the blog page to “Engineering Notes | Melchizedek Toteng”. Keep the rest of the page as it is.',
    userEdit: {
      file: 'blog.html',
      from: originalBlogIntro,
      to: 'Notes from my current software and consulting projects.',
    },
    edit: {
      file: 'blog.html',
      from: '<title>Blog | Melchizedek Toteng</title>',
      to: '<title>Engineering Notes | Melchizedek Toteng</title>',
    },
  },
  'ambiguous-scope': {
    prompt: 'Rename the Smart Basket “Learn more” link to “See screenshots”.',
  },
};
