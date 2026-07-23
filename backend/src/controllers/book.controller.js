import Book from "../models/book.model.js";
import { Expo } from "expo-server-sdk";

// Initialize Expo Server SDK
const expo = new Expo();

export const rentBook = async (req, res) => {
  try {
    const { id: bookId } = req.params;
    const renterId = req.user.id;
    const renterName = req.user.name;

    const book = await Book.findById(bookId)
      .populate("ownerId", "-password")
      .exec();

    if (!book) return res.status(404).json({ error: "Book not found" });
    if (book.isRented)
      return res.status(400).json({ error: "Book is already rented" });

    // Optional: Prevent renting own book
    if (book.ownerId._id.toString() === renterId.toString()) {
      return res.status(400).json({ error: "You cannot rent your own book" });
    }

    // Mark as rented
    book.isRented = true;
    await book.save();

    // -- SEND PUSH NOTIFICATION --
    const owner = book.ownerId;
    const ownerToken = owner?.expoPushToken;

    if (ownerToken && Expo.isExpoPushToken(ownerToken)) {
      const messages = [
        {
          to: ownerToken,
          sound: "default",
          title: "Book Rented! 📚",
          body: `${renterName} has rented your book: ${book.title}.`,
          data: { bookId: book._id },
        },
      ];

      try {
        // Batch notifications using Expo SDK chunking
        const chunks = expo.chunkPushNotifications(messages);

        for (const chunk of chunks) {
          const tickets = await expo.sendPushNotificationsAsync(chunk);

          // Handle delivery ticket status
          for (const ticket of tickets) {
            if (ticket.status === "error") {
              console.error(`Push ticket error: ${ticket.message}`);

              // Clean up token if device is no longer registered
              if (
                ticket.details &&
                ticket.details.error === "DeviceNotRegistered"
              ) {
                owner.expoPushToken = null;
                await owner.save();
              }
            }
          }
        }
      } catch (pushError) {
        console.error("Push Notification Delivery Error:", pushError);
      }
    }

    res.json({ message: "Book rented successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all books
export const getBooks = async (req, res) => {
  try {
    const books = await Book.find()
      .populate("ownerId", "-password") // hide sensitive fields
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Books fetched successfully",
      count: books.length,
      books,
    });
  } catch (error) {
    console.error("Error in getBooks:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get a single book by ID
export const getBook = async (req, res) => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id).populate(
      "ownerId",
      "-password -expoPushToken",
    );

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.status(200).json({
      message: "Book fetched successfully",
      book,
    });
  } catch (error) {
    console.error("Error in getBook:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Create a new book
export const createBook = async (req, res) => {
  try {
    const { title } = req.body;
    const ownerId = req.user.id;

    // Validate input
    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    // Create book
    const book = new Book({
      title,
      ownerId,
      isRented: false,
    });

    await book.save();

    res.status(201).json({
      message: "Book created successfully",
      book,
    });
  } catch (error) {
    console.error("Error in createBook:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
