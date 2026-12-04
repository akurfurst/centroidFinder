import { findJob } from "../services/db.service";

// Gets the status of the job (almost identical to getJob.js)
export function getJob(req, res) {
    const jobId = req.params.jobid;

    try {
        const { status } = findJob(jobId);

        switch (status) {
            case undefined: 
                res.status(404).send({ error: "Error fetching job status" });
                break;
            case "processing": 
                res.status(200).send({ status });
                break;
            case "done":
                // Needs to send result data (instead of CSV)
                res.status(200).send({ status });
                break;
            case "error":
                res.status(200).send({ status, error: "Error processing frame" });
                break;
        }
    } catch (e) {
        res.status(500).send({ error: "Error fetching job status" });
    }
}