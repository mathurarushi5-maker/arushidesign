# arushidesign

Portfolio of Arushi — arushidesign.com

## Adding a blog post

Each post is one file in `content/blog/`. The file name becomes the link:
`content/blog/my-new-post.md` is published at `arushidesign.com/writing/my-new-post/`.

**From GitHub in the browser**

1. Images first: open `assets/img/blog/`, choose **Add file → Upload files**, and upload your
   cover (and any images for inside the post). To keep them together, put them in a folder named
   after the post by typing `my-new-post/` before the file name.
2. Open `content/blog-template.md`, copy everything, then go to `content/blog/` and choose
   **Add file → Create new file**. Name it `my-new-post.md` and paste.
3. Fill in the top section:
   - `title`: the post title
   - `date`: `YYYY-MM-DD`. A future date schedules the post; it appears on that morning.
   - `status`: `published` to go live, or `draft` to keep it hidden
   - `summary`: one or two sentences
   - `cover`: the path to your cover image, e.g. `/assets/img/blog/my-new-post/cover.webp`
4. Write the post below the second `---`. The template shows headings, lists, quotes, bold,
   links and images.
5. **Commit changes** to `main`. The site rebuilds itself in about a minute (see the
   **Actions** tab).

To edit or unpublish a post later, open its file, click the pencil, change it (or set
`status: draft`) and commit.

**Building on your computer**

Run `python3 tools/build.py` from the repo root, then preview with
`python3 -m http.server 8000`.

## Adobe case study (password protected)

The repo is public, so the case study is never committed as plain text. Only an encrypted copy is.

1. Write it in `private/adobe/case-study.md` (same format as blog posts, without the top section)
   and put its images in `private/adobe/`. This folder is git-ignored and stays on your computer.
2. Build with your password (needs `pip3 install cryptography` once):
   `ADOBE_PASSWORD='your-password' python3 tools/build.py`
3. This writes the encrypted `content/adobe.sealed.json` and the page `adobe/index.html`. The home
   page Adobe card then links to `/adobe/` instead of email. Commit and push both.

Run step 2 again whenever you edit the case study or change the password. Normal builds without
the password leave the existing encrypted copy alone.
