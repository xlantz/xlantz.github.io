# How to publish a post

You can do all of this on github.com. No software to install.

1. Open the `src/content/posts` folder in this repository and click `_TEMPLATE.md`.
2. Copy its contents. Go back to `src/content/posts`, click **Add file → Create new file**, and name it after your post, like `economics-of-mlms.md` (lowercase, dashes, ends in `.md`). The name becomes the web address: `xlantz.github.io/posts/economics-of-mlms/`.
3. Paste, then fill in the top section: `title`, `date`, `shelf` (`scams`, `persuasion`, `money-belief`, `language`, `finance` or `tech`) and `summary`.
4. Write the post below the second `---` line.
5. When it's finished, change `draft: true` to `draft: false` and click **Commit changes**. The site updates in about two minutes.

## Optional extras

- **Video:** add `youtubeId:` with the code after `v=` in the YouTube link. The video appears at the top of the post.
- **Sources:** list them under `sources:` (label and url). They show in a Sources box, which is ideal for case files.
- **Start here:** set `startHere: true` on up to five of your best posts to feature them on the Start here page.

## Good to know

- Only finished posts appear. Drafts and files starting with `_` never show up anywhere.
- A topic shelf, the Latest list, the Writing page and Start here appear automatically once they have at least one published post.
- If something breaks, check the **Actions** tab. A red X usually means a typo in the top section, such as a missing quote mark or a shelf name that isn't one of the six.
