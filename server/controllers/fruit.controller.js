import { v4 as generateUUID } from 'uuid';
import { findJob } from "../services/db.service.js";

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

// Runs a frame through the ImageBinner
// Needs the frame to be in the request
export function processFrame(req, res) {
    // Create jobId
    const jobId = generateUUID();
    // Confirm jobId does not exist
    if (findJob(jobId) != undefined) {
        res.status(500).send({ message: "Error starting job" });
    }

    // Phase 3: Queries
    // Threshold & Color Key will be hardcoded for now
    
    // Job metadata will be different from the videoProcessor
    const jobMetadata = {
        id: jobId,
        status: "processing"
    }

    try {
        addJob(jobMetadata);
    } catch (e) {
        console.error(`Database Error: ${e}`);
    }

    // Run jar with job metadata
    // Don't have a jar yet

    // Send jobId back in accepted response
    res.status(202).send({ jobId });
}