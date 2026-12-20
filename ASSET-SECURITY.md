# Image security and provenance

Project thumbnails are local WebP raster images. They were decoded and re-encoded from the original PNGs. The derivatives omit embedded PNG metadata, including C2PA provenance chunks. Original images and their provenance remain available in Git history.

The SHA-256 manifest records source and derivative hashes. The static security check verifies derivative hashes, the WebP container, and permitted image chunks. Update the manifest after reviewing any replacement image.

The page Content Security Policy restricts images to the same origin. These measures cannot remove a Google Safe Browsing warning. Review the Security Issues report and request a review after addressing any findings.
