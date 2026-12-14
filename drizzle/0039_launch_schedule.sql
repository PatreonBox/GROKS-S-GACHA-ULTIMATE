-- Only a server running the launch build before opening can arm a reset.
CREATE TABLE launch_schedule (
 release_at INTEGER PRIMARY KEY,
 armed_at INTEGER NOT NULL CHECK(armed_at<release_at),
 completed_at INTEGER CHECK(completed_at>=release_at)
);
