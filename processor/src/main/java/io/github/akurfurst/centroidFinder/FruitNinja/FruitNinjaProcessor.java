package io.github.akurfurst.centroidFinder;

import java.io.File;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;
import java.awt.image.BufferedImage;

import javax.imageio.ImageIO;

public class FruitNinjaProcessor {
    /**
     * 
     * @param args input path, output path
     */
    public static void main(String args[]){
        String inputPath = args[0];
        String outPath = args[1];
        String bombPath = args[2];

        BufferedImage inputImage = null;
        try{
            inputImage = ImageIO.read(new File(inputPath));
        }catch(Exception e){
            System.err.println("Error loading image: " + inputPath);
            e.printStackTrace();
            return;
        }

        ColorDistanceFinder distanceFinder = new EuclideanColorDistance();

        //List of colors to search, add new colors here
        List<Integer> colors = new ArrayList<>(List.of(
            0xFE0000, //red
            0x009F0B,  //green
            0xFFFF00  //Yellow
        ));

        //list of groups for each color
        List<Group> groups = new ArrayList<>();

        //Search image for each color and add to groups
        ImageBinarizer binarizer = new FruitDistanceImageBinarizer(distanceFinder, colors, 10);
        ImageGroupFinder groupFinder = new BinarizingImageGroupFinder(binarizer, new DfsBinaryGroupFinder());
        groups.addAll(groupFinder.findConnectedGroups(inputImage));

        //bombs
        ImageBinarizer bombBinarizer = new DistanceImageBinarizer(distanceFinder, 0x606060, 10);
        ImageGroupFinder bombGroupFinder = new BinarizingImageGroupFinder(bombBinarizer, new DfsBinaryGroupFinder());
        List<Group> bombGroups = bombGroupFinder.findConnectedGroups(inputImage);

        //write to csv
        try (PrintWriter writer = new PrintWriter(outPath)) {
            for (Group group : groups) {
                writer.println(group.toCsvRow());
            }
            System.out.println("Groups summary saved as " + outPath);
        } catch (Exception e) {
            System.err.println("Error writing " + outPath);
            e.printStackTrace();
        }

        //bomb
        try (PrintWriter writer = new PrintWriter(bombPath)) {
            for (Group group : bombGroups) {
                writer.println(group.toCsvRow());
            }
            System.out.println("Groups summary saved as " + bombPath);
        } catch (Exception e) {
            System.err.println("Error writing " + bombPath);
            e.printStackTrace();
        }
    }
}
