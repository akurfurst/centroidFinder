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
            0xEA3322, //red
            0x449C2F  //green
        ));

        //list of groups for each color
        List<Group> groups = new ArrayList<>();

        //Search image for each color and add to groups
        for(int color : colors){
            ImageBinarizer binarizer = new DistanceImageBinarizer(distanceFinder, color, 10);
            ImageGroupFinder groupFinder = new BinarizingImageGroupFinder(binarizer, new DfsBinaryGroupFinder());
            groups.addAll(groupFinder.findConnectedGroups(inputImage));
        }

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
    }
}
