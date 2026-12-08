import {spawn} from 'child_process';
import { v4 as generateUUID } from 'uuid';
import fs from 'fs';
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
    //const id = generateUUID();
    //grab image from request
    const image = req.body;
    if(!image) return res.status(400).json({error: "No image"});
    const outputPath = `temp/fruitResults.csv`;
    const bombPath = 'temp/bombResults.csv'

    //save image
    const imagePath = `temp/fruitImage.png`;
    fs.writeFileSync(imagePath, image);

    // Run jar
    const jar = spawn('java', ['-jar', '../processor/target/fruitprocessor.jar', imagePath, outputPath, bombPath])

    jar.on('close', (code) =>{
        if(code !== 0){
            console.error(`Jar exited with code ${code}`);
            fs.rmSync(imagePath);
            return res.status(500).json({error: `Processing failed, code: ${code}`}); 
        }
        const csvData = fs.readFileSync(outputPath, 'utf-8');
        const rows = csvData.toString().split('\n').filter(r => r);
        const coordinates = rows.map(row => { 
            const [size, x, y] = row.split(',');
            return {x: parseInt(x), y: parseInt(y)};
        });
        //console.log(coordinates);

        //bomb
        const bombCsvData = fs.readFileSync(bombPath, 'utf-8');
        const bombRows = bombCsvData.toString().split('\n').filter(r => r);
        const bombCoordinates = bombRows.map(row => { 
            const [size, x, y] = row.split(',');
            return {x: parseInt(x), y: parseInt(y)};
        });
        console.log(bombCoordinates); 

        res.status(200).json({ coordinates, bombCoordinates });

        // fs.rmSync(imagePath);
        // fs.rmSync(outputPath);

        return 
    })

    jar.stderr.on('data', (data) => {
        console.error(`Java error: ${data.toString()}`);
    })

    jar.on('error', (err) => {
        res.status(500).json({error: "Failed to start processor"});
    });

}